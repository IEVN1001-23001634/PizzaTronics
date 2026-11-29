from collections import defaultdict
from uuid import uuid4
import secrets
from decimal import Decimal
import re

import mysql.connector
from flask import Blueprint, jsonify, request, session

from config import DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME
from permisos import requerir_roles, normalizar_rol

pedidos_bp = Blueprint('pedidos', __name__)

ESTADOS = ('pendiente', 'aceptado', 'en_preparacion', 'listo', 'en_reparto', 'entregado', 'cancelado')
MAX_PRODUCTOS_DISTINTOS = 10
MAX_UNIDADES_POR_PRODUCTO = 5
MAX_TOTAL_ARTICULOS = 20


def conectar():
    return mysql.connector.connect(host=DB_HOST, port=DB_PORT, user=DB_USER, password=DB_PASSWORD, database=DB_NAME)


def texto(valor, maximo=150):
    return valor.strip() if isinstance(valor, str) and len(valor.strip()) <= maximo else ''


def serializar(pedido):
    for clave in ('subtotal', 'iva', 'porcentaje_iva', 'total'):
        pedido[clave] = float(pedido[clave])
    pedido['fecha'] = pedido['fecha'].isoformat() if pedido['fecha'] else None
    return pedido


def cargar_pedidos(cursor, id_pedido=None):
    consulta = 'SELECT * FROM pedidos'
    parametros = ()
    if id_pedido is not None:
        consulta += ' WHERE id_pedido = %s'
        parametros = (id_pedido,)
    consulta += ' ORDER BY fecha DESC, id_pedido DESC'
    cursor.execute(consulta, parametros)
    pedidos = [serializar(fila) for fila in cursor.fetchall()]
    if not pedidos:
        return []
    ids = [p['id_pedido'] for p in pedidos]
    marcas = ','.join(['%s'] * len(ids))
    cursor.execute(f'SELECT id_pedido, id_producto, nombre, cantidad, precio_unitario, subtotal FROM pedido_detalles WHERE id_pedido IN ({marcas}) ORDER BY id_detalle', tuple(ids))
    detalles = defaultdict(list)
    for item in cursor.fetchall():
        item['precio_unitario'] = float(item['precio_unitario'])
        item['subtotal'] = float(item['subtotal'])
        detalles[item['id_pedido']].append(item)
    cursor.execute(f'SELECT id_pedido, estado_anterior, estado_nuevo, fecha FROM pedido_historial WHERE id_pedido IN ({marcas}) ORDER BY id_historial', tuple(ids))
    historial = defaultdict(list)
    for fila in cursor.fetchall():
        fila['fecha'] = fila['fecha'].isoformat()
        historial[fila['id_pedido']].append(fila)
    for pedido in pedidos:
        pedido['detalles'] = detalles[pedido['id_pedido']]
        pedido['historial'] = historial[pedido['id_pedido']]
    return pedidos


def comprobar_datos(datos):
    if not isinstance(datos, dict):
        raise ValueError('Solicitud JSON inválida.')
    nombre = texto(datos.get('nombre'), 100)
    telefono = texto(datos.get('telefono'), 20)
    canal = datos.get('canal')
    metodo = datos.get('metodo_pago')
    if len(nombre) < 3 or not re.fullmatch(r'\d{10}', telefono):
        raise ValueError('Nombre o teléfono inválido.')
    if canal not in ('sucursal', 'domicilio') or metodo != 'tarjeta':
        raise ValueError('Tipo de entrega o método de pago inválido.')
    direccion = datos.get('direccion') or {}
    if not isinstance(direccion, dict):
        raise ValueError('Dirección inválida.')
    campos = ('calle', 'numero', 'colonia', 'ciudad', 'codigoPostal', 'referencias')
    direccion = {c: texto(direccion.get(c, ''), 150 if c != 'referencias' else 300) for c in campos}
    if canal == 'domicilio':
        if any(not direccion[c] for c in ('calle', 'numero', 'colonia', 'ciudad')) or not re.fullmatch(r'\d{5}', direccion['codigoPostal']):
            raise ValueError('Completa la dirección de entrega y el código postal.')
    items = datos.get('items')
    if not isinstance(items, list) or not items:
        raise ValueError('El pedido debe contener al menos un producto.')
    cantidades = defaultdict(int)
    total_articulos = 0
    for item in items:
        if not isinstance(item, dict) or type(item.get('id_producto')) is not int or type(item.get('cantidad')) is not int:
            raise ValueError('Producto o cantidad inválidos.')
        if item['id_producto'] <= 0:
            raise ValueError('Producto inválido.')
        if item['cantidad'] < 1 or item['cantidad'] > MAX_UNIDADES_POR_PRODUCTO:
            raise ValueError(f'Cada producto permite de 1 a {MAX_UNIDADES_POR_PRODUCTO} unidades por pedido.')
        cantidades[item['id_producto']] += item['cantidad']
        if cantidades[item['id_producto']] > MAX_UNIDADES_POR_PRODUCTO:
            raise ValueError(f'Cada producto permite como máximo {MAX_UNIDADES_POR_PRODUCTO} unidades por pedido.')
        total_articulos += item['cantidad']
    if len(cantidades) > MAX_PRODUCTOS_DISTINTOS:
        raise ValueError(f'El pedido permite como máximo {MAX_PRODUCTOS_DISTINTOS} productos distintos.')
    if total_articulos > MAX_TOTAL_ARTICULOS:
        raise ValueError(f'El pedido permite como máximo {MAX_TOTAL_ARTICULOS} artículos en total.')
    return nombre, telefono, canal, metodo, direccion, cantidades


def crear_cliente(cursor, nombre, telefono, direccion):
    cursor.execute('SELECT id_usuario FROM clientes WHERE telefono = %s AND TRIM(CONCAT(nombre, " ", apellido_paterno)) = %s ORDER BY id_usuario DESC LIMIT 1', (telefono, nombre))
    fila = cursor.fetchone()
    if fila:
        return fila['id_usuario']
    cursor.execute('''
        INSERT INTO clientes (nombre, apellido_paterno, apellido_materno, correo, telefono, calle, numero, colonia, ciudad, codigo_postal, referencia)
        VALUES (%s, %s, '', '', %s, %s, %s, %s, %s, %s, %s)
    ''', (nombre, '', telefono, direccion['calle'], direccion['numero'], direccion['colonia'], direccion['ciudad'], direccion['codigoPostal'], direccion['referencias']))
    return cursor.lastrowid


@pedidos_bp.get('/api/pedidos')
@requerir_roles('Administrador', 'Cajero', 'Cocinero')
def listar():
    conexion = None
    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)
        return jsonify(cargar_pedidos(cursor))
    except mysql.connector.Error:
        return jsonify({'error': 'No fue posible consultar los pedidos.'}), 500
    finally:
        if conexion:
            conexion.close()


@pedidos_bp.get('/api/pedidos/<int:id_pedido>')
@requerir_roles('Administrador', 'Cajero', 'Cocinero')
def detalle(id_pedido):
    conexion = None
    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)
        pedidos = cargar_pedidos(cursor, id_pedido)
        return (jsonify(pedidos[0]), 200) if pedidos else (jsonify({'error': 'Pedido no encontrado.'}), 404)
    except mysql.connector.Error:
        return jsonify({'error': 'No fue posible consultar el pedido.'}), 500
    finally:
        if conexion:
            conexion.close()


@pedidos_bp.get('/api/pedidos/tablero-sucursal')
def tablero_sucursal():
    conexion = None
    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)
        cursor.execute("""
            SELECT folio, estado, fecha, solicitud_estado, solicitud_destino, solicitud_respuesta,
                   CASE WHEN estado = 'cancelado' THEN
                       GREATEST(0, 60000 - TIMESTAMPDIFF(MICROSECOND, fecha_cancelacion, NOW(6)) DIV 1000)
                   ELSE NULL END AS cancelacion_restante_ms
            FROM (
                SELECT p.*, COALESCE(p.solicitud_resuelto_fecha, (
                    SELECT MAX(h.fecha) FROM pedido_historial h
                    WHERE h.id_pedido = p.id_pedido AND h.estado_nuevo = 'cancelado'
                )) AS fecha_cancelacion
                FROM pedidos p WHERE p.canal = 'sucursal'
            ) tablero
            WHERE (estado IN ('pendiente', 'aceptado', 'en_preparacion', 'listo')
                   AND fecha >= NOW() - INTERVAL 24 HOUR)
               OR (estado = 'cancelado' AND fecha_cancelacion > NOW(6) - INTERVAL 1 MINUTE)
            ORDER BY fecha DESC, id_pedido DESC
            LIMIT 100
        """)
        return jsonify({
            'pedidos': [
                {
                    'folio': pedido['folio'],
                    'estado': pedido['estado'],
                    'fecha': pedido['fecha'].isoformat(),
                    'mensaje': aviso_cliente(pedido),
                    'cancelacion_restante_ms': pedido['cancelacion_restante_ms']
                }
                for pedido in cursor.fetchall()
            ]
        })
    except mysql.connector.Error:
        return jsonify({'error': 'No fue posible cargar el tablero de pedidos.'}), 500
    finally:
        if conexion:
            conexion.close()


@pedidos_bp.get('/api/pedidos/seguimiento/<token>')
def seguimiento(token):
    """Consulta pública y de solo lectura mediante el token privado del pedido."""
    if not re.fullmatch(r'[0-9a-f]{64}', token):
        return jsonify({'error': 'El enlace de seguimiento no es válido.'}), 404
    conexion = None
    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)
        cursor.execute(
            'SELECT id_pedido, folio, estado, canal, fecha, total, motivo_cancelacion, solicitud_estado, solicitud_destino, solicitud_respuesta FROM pedidos WHERE seguimiento_token = %s',
            (token,)
        )
        pedido = cursor.fetchone()
        if not pedido:
            return jsonify({'error': 'No encontramos un pedido con este enlace.'}), 404
        cursor.execute(
            'SELECT estado_nuevo, fecha FROM pedido_historial WHERE id_pedido = %s ORDER BY id_historial',
            (pedido['id_pedido'],)
        )
        historial = [{'estado': fila['estado_nuevo'], 'fecha': fila['fecha'].isoformat()} for fila in cursor.fetchall()]
        return jsonify({
            'folio': pedido['folio'], 'estado': pedido['estado'], 'canal': pedido['canal'],
            'fecha': pedido['fecha'].isoformat(), 'total': float(pedido['total']), 'historial': historial,
            'mensaje': aviso_cliente(pedido) or ('Espera mientras caja confirma los ingredientes.' if pedido['estado'] == 'pendiente' else '')
        })
    except mysql.connector.Error:
        return jsonify({'error': 'No fue posible consultar el pedido.'}), 500
    finally:
        if conexion:
            conexion.close()


@pedidos_bp.post('/api/pedidos')
def crear():
    conexion = None
    try:
        nombre, telefono, canal, metodo, direccion, cantidades = comprobar_datos(request.get_json(silent=True))
        conexion = conectar()
        conexion.start_transaction()
        cursor = conexion.cursor(dictionary=True)
        ids = sorted(cantidades)
        marcas = ','.join(['%s'] * len(ids))
        cursor.execute(f"""
            SELECT p.id_producto, p.nombre, p.precio, p.disponibilidad,
                   LOWER(TRIM(c.nombre)) AS categoria
            FROM productos p
            JOIN categorias c ON c.id_categoria = p.id_categoria
            WHERE p.id_producto IN ({marcas})
            ORDER BY p.id_producto FOR UPDATE
        """, tuple(ids))
        productos = {fila['id_producto']: fila for fila in cursor.fetchall()}
        if len(productos) != len(ids) or any(not productos[i]['disponibilidad'] for i in ids):
            raise ValueError('Hay productos inexistentes o no disponibles.')

        ids_bebidas = [i for i in ids if productos[i]['categoria'] == 'bebida']
        ids_preparados = [i for i in ids if productos[i]['categoria'] != 'bebida']
        necesidades = defaultdict(lambda: Decimal('0'))
        recetas = defaultdict(list)
        if ids_preparados:
            marcas_recetas = ','.join(['%s'] * len(ids_preparados))
            cursor.execute(f"""
                SELECT id_producto, id_ingrediente, cantidad
                FROM recetas
                WHERE id_producto IN ({marcas_recetas})
                ORDER BY id_producto, id_ingrediente
            """, tuple(ids_preparados))
            for fila in cursor.fetchall():
                recetas[fila['id_producto']].append(fila)
                necesidades[fila['id_ingrediente']] += fila['cantidad'] * cantidades[fila['id_producto']]
            sin_receta = [productos[i]['nombre'] for i in ids_preparados if not recetas[i]]
            if sin_receta:
                raise ValueError('Productos sin receta: ' + ', '.join(sin_receta))

        insumos = sorted(necesidades)
        ingredientes = {}
        if insumos:
            marcas_insumos = ','.join(['%s'] * len(insumos))
            cursor.execute(f"""
                SELECT id_ingrediente, nombre, stock_actual, activo
                FROM ingredientes
                WHERE id_ingrediente IN ({marcas_insumos})
                ORDER BY id_ingrediente FOR UPDATE
            """, tuple(insumos))
            ingredientes = {fila['id_ingrediente']: fila for fila in cursor.fetchall()}
            for id_insumo in insumos:
                ingrediente = ingredientes.get(id_insumo)
                if not ingrediente or not ingrediente['activo'] or ingrediente['stock_actual'] < necesidades[id_insumo]:
                    raise ValueError(f'Inventario insuficiente: {ingrediente["nombre"] if ingrediente else "ingrediente desconocido"}.')

        terminados = {}
        if ids_bebidas:
            marcas_bebidas = ','.join(['%s'] * len(ids_bebidas))
            cursor.execute(f"""
                SELECT id_producto, stock_actual
                FROM inventario_productos_terminados
                WHERE id_producto IN ({marcas_bebidas})
                ORDER BY id_producto FOR UPDATE
            """, tuple(ids_bebidas))
            terminados = {fila['id_producto']: fila for fila in cursor.fetchall()}
            for id_producto in ids_bebidas:
                item = terminados.get(id_producto)
                if not item or item['stock_actual'] < cantidades[id_producto]:
                    raise ValueError(f'Bebida sin existencias suficientes: {productos[id_producto]["nombre"]}.')

        total = sum((productos[i]['precio'] * cantidades[i] for i in ids), Decimal('0.00'))
        subtotal = (total / Decimal('1.16')).quantize(Decimal('0.01'))
        iva = total - subtotal
        id_usuario = crear_cliente(cursor, nombre, telefono, direccion)
        direccion_texto = ', '.join(filter(None, [
            f'{direccion["calle"]} {direccion["numero"]}'.strip(), direccion['colonia'],
            direccion['ciudad'], direccion['codigoPostal'], direccion['referencias']
        ])) if canal == 'domicilio' else ''
        token_seguimiento = secrets.token_hex(32)
        cursor.execute("""
            INSERT INTO pedidos (folio, id_usuario, cliente_nombre, direccion_entrega, canal, estado, estado_pago, metodo_pago, subtotal, iva, porcentaje_iva, total, seguimiento_token)
            VALUES (%s, %s, %s, %s, %s, 'pendiente', 'pendiente', %s, %s, %s, 16.00, %s, %s)
        """, (str(uuid4()), id_usuario, nombre, direccion_texto, canal, metodo, subtotal, iva, total, token_seguimiento))
        id_pedido = cursor.lastrowid
        from datetime import datetime
        folio = f'PT-{datetime.now():%Y%m%d}-{id_pedido:05d}'
        cursor.execute('UPDATE pedidos SET folio = %s WHERE id_pedido = %s', (folio, id_pedido))
        for i in ids:
            producto = productos[i]
            cantidad = cantidades[i]
            cursor.execute("""
                INSERT INTO pedido_detalles (id_pedido, id_producto, nombre, cantidad, precio_unitario, subtotal)
                VALUES (%s, %s, %s, %s, %s, %s)
            """, (id_pedido, i, producto['nombre'], cantidad, producto['precio'], producto['precio'] * cantidad))
        cursor.execute("INSERT INTO pedido_historial (id_pedido, estado_anterior, estado_nuevo) VALUES (%s, NULL, 'pendiente')", (id_pedido,))

        for id_insumo in insumos:
            anterior = ingredientes[id_insumo]['stock_actual']
            cantidad = necesidades[id_insumo]
            nuevo = anterior - cantidad
            cursor.execute('UPDATE ingredientes SET stock_actual = %s WHERE id_ingrediente = %s', (nuevo, id_insumo))
            cursor.execute("""
                INSERT INTO movimientos_inventario
                    (id_ingrediente, id_pedido, tipo, cantidad, stock_anterior, stock_nuevo, motivo)
                VALUES (%s, %s, 'salida', %s, %s, %s, 'Reserva de ingredientes por pedido')
            """, (id_insumo, id_pedido, cantidad, anterior, nuevo))

        for id_producto in ids_bebidas:
            anterior = terminados[id_producto]['stock_actual']
            cantidad = Decimal(cantidades[id_producto])
            nuevo = anterior - cantidad
            cursor.execute("""
                UPDATE inventario_productos_terminados
                SET stock_actual = %s WHERE id_producto = %s
            """, (nuevo, id_producto))
            cursor.execute("""
                INSERT INTO movimientos_productos_terminados
                    (id_producto, id_pedido, tipo, cantidad, stock_anterior, stock_nuevo, motivo)
                VALUES (%s, %s, 'salida', %s, %s, %s, 'Reserva de bebida por pedido')
            """, (id_producto, id_pedido, cantidad, anterior, nuevo))

        conexion.commit()
        return jsonify({
            'id_pedido': id_pedido, 'folio': folio, 'total': float(total),
            'estado': 'pendiente', 'metodo_pago_simulado': metodo,
            'seguimiento_token': token_seguimiento
        }), 201
    except ValueError as error:
        if conexion:
            conexion.rollback()
        return jsonify({'error': str(error)}), 400
    except mysql.connector.Error:
        if conexion:
            conexion.rollback()
        return jsonify({'error': 'No fue posible registrar el pedido en MySQL.'}), 500
    finally:
        if conexion:
            conexion.close()


@pedidos_bp.patch('/api/pedidos/<int:id_pedido>/estado')
@requerir_roles('Administrador', 'Cajero', 'Cocinero')
def cambiar_estado(id_pedido):
    datos = request.get_json(silent=True)
    nuevo = datos.get('estado') if isinstance(datos, dict) else None
    if nuevo not in ESTADOS:
        return jsonify({'error': 'Estado inválido.'}), 400
    motivo = None
    from auth_api import obtener_empleado
    empleado = obtener_empleado(session.get('id_empleado'))
    rol_empleado = normalizar_rol(empleado['rol']) if empleado else ''
    conexion = None
    try:
        conexion = conectar()
        conexion.start_transaction()
        cursor = conexion.cursor(dictionary=True)
        cursor.execute('SELECT id_pedido, estado, canal, solicitud_estado, solicitud_motivo FROM pedidos WHERE id_pedido = %s FOR UPDATE', (id_pedido,))
        pedido = cursor.fetchone()
        if not pedido:
            raise ValueError('Pedido no encontrado.')
        anterior = pedido['estado']
        if pedido['solicitud_estado'] == 'pendiente' and nuevo != 'cancelado':
            return jsonify({'error': 'Pedido en revisión por gerencia.'}), 409
        if nuevo == 'cancelado' and rol_empleado not in ('administrador', 'super admin'):
            return jsonify({'error': 'Solo gerencia puede cancelar pedidos.'}), 403
        if nuevo == 'cancelado' and pedido['solicitud_estado'] != 'pendiente':
            return jsonify({'error': 'No existe una solicitud pendiente.'}), 409
        avances = {
            'pendiente': 'aceptado',
            'aceptado': 'en_preparacion',
            'en_preparacion': 'listo',
            'listo': 'en_reparto' if pedido['canal'] == 'domicilio' else 'entregado',
            'en_reparto': 'entregado'
        }
        permitido = avances.get(anterior) == nuevo or (nuevo == 'cancelado' and anterior in ('pendiente', 'aceptado', 'en_preparacion', 'listo'))
        if not permitido:
            raise ValueError('Transición de estado no permitida.')

        if nuevo in ('aceptado', 'cancelado', 'entregado'):
            if rol_empleado not in ('administrador', 'cajero', 'super admin'):
                raise ValueError('Solo caja o administración puede confirmar, cancelar o entregar pedidos.')
        elif nuevo == 'en_reparto':
            if rol_empleado not in ('administrador', 'cajero', 'super admin'):
                raise ValueError('Solo caja o administración puede enviar pedidos a reparto.')
        elif nuevo in ('en_preparacion', 'listo'):
            if rol_empleado not in ('administrador', 'cocinero', 'super admin'):
                raise ValueError('Solo cocina o administración puede avanzar este pedido.')

        if nuevo == 'cancelado':
            motivo = texto(datos.get('motivo'), 500)
            if len(motivo) < 5:
                raise ValueError('Indica un motivo de cancelación de 5 a 500 caracteres.')
            if datos.get('destino') not in ('cocina', 'cliente'):
                raise ValueError('Selecciona el destinatario.')
        if nuevo == 'cancelado' and anterior in ('pendiente', 'aceptado'):
            cursor.execute("""
                SELECT id_ingrediente, SUM(cantidad) AS cantidad
                FROM movimientos_inventario
                WHERE id_pedido = %s AND tipo = 'salida'
                GROUP BY id_ingrediente ORDER BY id_ingrediente
            """, (id_pedido,))
            reservas = cursor.fetchall()
            for reserva in reservas:
                cursor.execute('SELECT stock_actual FROM ingredientes WHERE id_ingrediente = %s FOR UPDATE', (reserva['id_ingrediente'],))
                anterior_stock = cursor.fetchone()['stock_actual']
                nuevo_stock = anterior_stock + reserva['cantidad']
                cursor.execute('UPDATE ingredientes SET stock_actual = %s WHERE id_ingrediente = %s', (nuevo_stock, reserva['id_ingrediente']))
                cursor.execute("""
                    INSERT INTO movimientos_inventario
                        (id_ingrediente, id_pedido, tipo, cantidad, stock_anterior, stock_nuevo, motivo)
                    VALUES (%s, %s, 'entrada', %s, %s, %s, 'Devolución por cancelación')
                """, (reserva['id_ingrediente'], id_pedido, reserva['cantidad'], anterior_stock, nuevo_stock))

            cursor.execute("""
                SELECT id_producto, SUM(cantidad) AS cantidad
                FROM movimientos_productos_terminados
                WHERE id_pedido = %s AND tipo = 'salida'
                GROUP BY id_producto ORDER BY id_producto
            """, (id_pedido,))
            bebidas_reservadas = cursor.fetchall()
            for reserva in bebidas_reservadas:
                cursor.execute("""
                    SELECT stock_actual FROM inventario_productos_terminados
                    WHERE id_producto = %s FOR UPDATE
                """, (reserva['id_producto'],))
                fila = cursor.fetchone()
                if fila is None:
                    raise ValueError('No se pudo recuperar el inventario de una bebida.')
                anterior_stock = fila['stock_actual']
                nuevo_stock = anterior_stock + reserva['cantidad']
                cursor.execute("""
                    UPDATE inventario_productos_terminados
                    SET stock_actual = %s WHERE id_producto = %s
                """, (nuevo_stock, reserva['id_producto']))
                cursor.execute("""
                    INSERT INTO movimientos_productos_terminados
                        (id_producto, id_pedido, tipo, cantidad, stock_anterior, stock_nuevo, motivo)
                    VALUES (%s, %s, 'entrada', %s, %s, %s, 'Devolución de bebida por cancelación')
                """, (reserva['id_producto'], id_pedido, reserva['cantidad'], anterior_stock, nuevo_stock))

        if nuevo == 'cancelado':
            cursor.execute('UPDATE pedidos SET estado = %s, motivo_cancelacion = %s, cancelado_por = %s, solicitud_estado = %s, solicitud_respuesta = %s, solicitud_destino = %s, solicitud_resuelto_por = %s, solicitud_resuelto_fecha = NOW() WHERE id_pedido = %s', (nuevo, motivo, session.get('id_empleado'), 'aprobada', motivo, datos['destino'], session.get('id_empleado'), id_pedido))
        else:
            cursor.execute('UPDATE pedidos SET estado = %s WHERE id_pedido = %s', (nuevo, id_pedido))
        cursor.execute('INSERT INTO pedido_historial (id_pedido, estado_anterior, estado_nuevo) VALUES (%s, %s, %s)', (id_pedido, anterior, nuevo))
        conexion.commit()
        return jsonify({'success': True, 'id_pedido': id_pedido, 'estado': nuevo})
    except ValueError as error:
        if conexion:
            conexion.rollback()
        return jsonify({'error': str(error)}), 409
    except mysql.connector.Error:
        if conexion:
            conexion.rollback()
        return jsonify({'error': 'Error al actualizar el pedido.'}), 500
    finally:
        if conexion:
            conexion.close()


def aviso_cliente(pedido):
    if pedido['solicitud_estado'] == 'pendiente':
        return 'Tu pedido está en revisión por gerencia.'
    mensaje = pedido['solicitud_respuesta'] if pedido['solicitud_destino'] == 'cliente' else ''
    if pedido['estado'] == 'cancelado':
        return 'Tu pedido fue cancelado. ' + (mensaje or 'Comunícate con caja para más información.')
    return mensaje or ''


@pedidos_bp.post('/api/pedidos/<int:id_pedido>/solicitud-cancelacion')
@requerir_roles('Cocinero', 'Cajero', 'Administrador')
def solicitar_cancelacion(id_pedido):
    datos = request.get_json(silent=True) or {}
    motivo = texto(datos.get('motivo'), 500) if isinstance(datos, dict) else ''
    if len(motivo) < 5:
        return jsonify({'error': 'Indica un motivo de 5 a 500 caracteres.'}), 400
    conexion = None
    try:
        from auth_api import obtener_empleado
        empleado = obtener_empleado(session.get('id_empleado'))
        rol = normalizar_rol(empleado['rol']) if empleado else ''
        estados = ('aceptado', 'en_preparacion') if rol == 'cocinero' else ('pendiente', 'aceptado', 'en_preparacion', 'listo')
        marcas = ",".join(["%s"] * len(estados))
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)
        cursor.execute(f"""UPDATE pedidos SET solicitud_estado='pendiente', solicitud_motivo=%s,
            solicitud_por=%s, solicitud_fecha=NOW(), solicitud_respuesta=NULL, solicitud_destino=NULL,
            solicitud_resuelto_por=NULL, solicitud_resuelto_fecha=NULL
            WHERE id_pedido=%s AND estado IN ({marcas})
            AND (solicitud_estado IS NULL OR solicitud_estado <> 'pendiente')""",
            (motivo, session.get('id_empleado'), id_pedido, *estados))
        if cursor.rowcount != 1:
            conexion.rollback()
            return jsonify({'error': 'El pedido no admite una nueva solicitud.'}), 409
        conexion.commit()
        return jsonify({'success': True})
    except mysql.connector.Error:
        if conexion: conexion.rollback()
        return jsonify({'error': 'No se pudo registrar la solicitud.'}), 500
    finally:
        if conexion: conexion.close()


@pedidos_bp.get('/api/pedidos/solicitudes-cancelacion')
@requerir_roles('Administrador')
def solicitudes_cancelacion():
    conexion = None
    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)
        cursor.execute("""SELECT id_pedido, folio, estado, canal, solicitud_motivo, solicitud_por,
            solicitud_fecha FROM pedidos WHERE solicitud_estado='pendiente' ORDER BY solicitud_fecha""")
        return jsonify(cursor.fetchall())
    except mysql.connector.Error:
        return jsonify({'error': 'No se pudieron consultar las solicitudes.'}), 500
    finally:
        if conexion: conexion.close()


@pedidos_bp.patch('/api/pedidos/<int:id_pedido>/rechazar-cancelacion')
@requerir_roles('Administrador')
def rechazar_cancelacion(id_pedido):
    datos = request.get_json(silent=True) or {}
    mensaje = texto(datos.get('motivo'), 500) if isinstance(datos, dict) else ''
    destino = datos.get('destino') if isinstance(datos, dict) else None
    if len(mensaje) < 5 or destino not in ('cocina', 'cliente'):
        return jsonify({'error': 'Indica un mensaje y destinatario válidos.'}), 400
    conexion = None
    try:
        conexion = conectar()
        cursor = conexion.cursor()
        cursor.execute("""UPDATE pedidos SET solicitud_estado='rechazada', solicitud_respuesta=%s,
            solicitud_destino=%s, solicitud_resuelto_por=%s, solicitud_resuelto_fecha=NOW()
            WHERE id_pedido=%s AND solicitud_estado='pendiente'""", (mensaje, destino, session.get('id_empleado'), id_pedido))
        if cursor.rowcount != 1:
            conexion.rollback()
            return jsonify({'error': 'La solicitud ya fue resuelta.'}), 409
        conexion.commit()
        return jsonify({'success': True})
    except mysql.connector.Error:
        if conexion: conexion.rollback()
        return jsonify({'error': 'No se pudo resolver la solicitud.'}), 500
    finally:
        if conexion: conexion.close()
