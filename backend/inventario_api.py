from decimal import Decimal, InvalidOperation

import mysql.connector
from flask import Blueprint, jsonify, request

from config import DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME

inventario_bp = Blueprint('inventario', __name__)


def conectar():
    return mysql.connector.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASSWORD,
        database=DB_NAME
    )


def serializar_ingrediente(registro):
    return {
        **registro,
        'stock_actual': float(registro['stock_actual']),
        'stock_minimo': float(registro['stock_minimo']),
        'costo_unitario': float(registro['costo_unitario']),
        'activo': bool(registro['activo']),
        'fecha_registro': registro['fecha_registro'].isoformat() if registro['fecha_registro'] else None
    }


def serializar_movimiento(registro):
    return {
        **registro,
        'cantidad': float(registro['cantidad']),
        'stock_anterior': float(registro['stock_anterior']),
        'stock_nuevo': float(registro['stock_nuevo']),
        'fecha': registro['fecha'].isoformat() if registro['fecha'] else None
    }


def decimal_positivo(valor, acepta_cero=False):
    if isinstance(valor, bool):
        raise ValueError('Cantidad inválida')
    try:
        numero = Decimal(str(valor))
    except (InvalidOperation, TypeError, ValueError):
        raise ValueError('Cantidad inválida')
    if not numero.is_finite() or numero > Decimal('999999999.999'):
        raise ValueError('Cantidad fuera de rango')
    if numero < 0 or (numero == 0 and not acepta_cero):
        raise ValueError('La cantidad debe ser positiva')
    if numero != numero.quantize(Decimal('0.001')):
        raise ValueError('Utiliza como máximo tres decimales')
    return numero


@inventario_bp.get('/api/inventario')
def obtener_inventario():
    conexion = None
    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)
        cursor.execute('''
            SELECT id_ingrediente, id_unidad, nombre, stock_actual,
                   stock_minimo, costo_unitario, activo, fecha_registro
            FROM ingredientes
            ORDER BY activo DESC, nombre ASC
        ''')
        ingredientes = [serializar_ingrediente(x) for x in cursor.fetchall()]
        cursor.execute("""
            SELECT ip.id_ingrediente, pr.id_proveedor, pr.nombre
            FROM ingrediente_proveedores ip
            INNER JOIN proveedores pr ON pr.id_proveedor = ip.id_proveedor
            ORDER BY pr.nombre
        """)
        proveedores = {}
        for fila in cursor.fetchall():
            proveedores.setdefault(fila['id_ingrediente'], []).append({
                'id_proveedor': fila['id_proveedor'], 'nombre': fila['nombre']
            })
        for ingrediente in ingredientes:
            ingrediente['proveedores'] = proveedores.get(ingrediente['id_ingrediente'], [])
        return jsonify(ingredientes)
    except mysql.connector.Error:
        return jsonify({'error': 'No se pudo consultar el inventario'}), 500
    finally:
        if conexion is not None:
            conexion.close()


@inventario_bp.get('/api/inventario/movimientos')
def listar_movimientos():
    conexion = None
    try:
        limite = min(max(int(request.args.get('limite', 50)), 1), 200)
    except (ValueError, TypeError):
        return jsonify({'error': 'Límite inválido'}), 400
    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)
        cursor.execute('''
            SELECT m.id_movimiento, m.id_ingrediente, i.nombre AS ingrediente,
                   m.id_pedido, m.id_compra, m.tipo, m.cantidad,
                   m.stock_anterior, m.stock_nuevo, m.motivo, m.fecha
            FROM movimientos_inventario m
            JOIN ingredientes i ON i.id_ingrediente = m.id_ingrediente
            ORDER BY m.id_movimiento DESC
            LIMIT %s
        ''', (limite,))
        return jsonify([serializar_movimiento(x) for x in cursor.fetchall()])
    except mysql.connector.Error:
        return jsonify({'error': 'No se pudieron consultar los movimientos'}), 500
    finally:
        if conexion is not None:
            conexion.close()


@inventario_bp.post('/api/inventario/movimientos')
def registrar_movimiento():
    datos = request.get_json(silent=True)
    if not isinstance(datos, dict):
        return jsonify({'error': 'Se requiere un objeto JSON'}), 400
    id_ingrediente = datos.get('id_ingrediente')
    tipo = datos.get('tipo')
    motivo = datos.get('motivo', '')
    if type(id_ingrediente) is not int or id_ingrediente <= 0:
        return jsonify({'error': 'Ingrediente inválido'}), 400
    if tipo not in ('entrada', 'salida', 'ajuste'):
        return jsonify({'error': 'Tipo de movimiento inválido'}), 400
    if not isinstance(motivo, str) or len(motivo.strip()) > 250:
        return jsonify({'error': 'El motivo supera 250 caracteres'}), 400
    try:
        cantidad = decimal_positivo(datos.get('cantidad'), acepta_cero=(tipo == 'ajuste'))
    except ValueError as error:
        return jsonify({'error': str(error)}), 400
    conexion = None
    try:
        conexion = conectar()
        conexion.start_transaction()
        cursor = conexion.cursor(dictionary=True)
        cursor.execute('''
            SELECT id_ingrediente, stock_actual, activo
            FROM ingredientes WHERE id_ingrediente = %s FOR UPDATE
        ''', (id_ingrediente,))
        ingrediente = cursor.fetchone()
        if ingrediente is None:
            conexion.rollback()
            return jsonify({'error': 'Ingrediente no encontrado'}), 404
        if not ingrediente['activo']:
            conexion.rollback()
            return jsonify({'error': 'No se pueden modificar ingredientes inactivos'}), 409
        anterior = ingrediente['stock_actual']
        if tipo == 'entrada':
            nuevo = anterior + cantidad
            cantidad_movimiento = cantidad
        elif tipo == 'salida':
            nuevo = anterior - cantidad
            cantidad_movimiento = cantidad
        else:
            nuevo = cantidad
            cantidad_movimiento = abs(nuevo - anterior)
        if nuevo < 0:
            conexion.rollback()
            return jsonify({'error': 'Stock insuficiente para la salida'}), 409
        if nuevo > Decimal('999999999.999'):
            conexion.rollback()
            return jsonify({'error': 'Stock fuera de rango'}), 400
        if nuevo == anterior:
            conexion.rollback()
            return jsonify({'error': 'El stock no cambió'}), 400
        cursor.execute('''
            UPDATE ingredientes SET stock_actual = %s WHERE id_ingrediente = %s
        ''', (nuevo, id_ingrediente))
        cursor.execute('''
            INSERT INTO movimientos_inventario
                (id_ingrediente, id_pedido, id_compra, tipo, cantidad,
                 stock_anterior, stock_nuevo, motivo)
            VALUES (%s, NULL, NULL, %s, %s, %s, %s, %s)
        ''', (id_ingrediente, tipo, cantidad_movimiento, anterior, nuevo, motivo.strip() or None))
        id_movimiento = cursor.lastrowid
        conexion.commit()
        return jsonify({
            'success': True,
            'id_movimiento': id_movimiento,
            'id_ingrediente': id_ingrediente,
            'tipo': tipo,
            'stock_anterior': float(anterior),
            'stock_nuevo': float(nuevo)
        }), 201
    except mysql.connector.Error:
        if conexion is not None:
            conexion.rollback()
        return jsonify({'error': 'No se pudo registrar el movimiento'}), 500
    finally:
        if conexion is not None:
            conexion.close()


@inventario_bp.patch('/api/inventario/<int:id_ingrediente>')
def editar_insumo(id_ingrediente):
    from permisos import requerir_roles

    @requerir_roles('Almacen', 'Super Admin', 'Administrador')
    def ejecutar():
        datos = request.get_json(silent=True)
        if not isinstance(datos, dict) or not datos:
            return jsonify({'error': 'Se requieren datos JSON'}), 400
        permitidos = {'nombre', 'stock_minimo', 'costo_unitario', 'activo'}
        if not set(datos).issubset(permitidos):
            return jsonify({'error': 'Campos no permitidos'}), 400
        cambios = {}
        try:
            if 'nombre' in datos:
                nombre = datos['nombre']
                if not isinstance(nombre, str) or not nombre.strip() or len(nombre.strip()) > 150:
                    raise ValueError('Nombre inválido (máximo 150 caracteres)')
                cambios['nombre'] = nombre.strip()
            if 'stock_minimo' in datos:
                cambios['stock_minimo'] = decimal_positivo(datos['stock_minimo'], acepta_cero=True)
            if 'costo_unitario' in datos:
                costo = decimal_positivo(datos['costo_unitario'], acepta_cero=True)
                if costo > Decimal('9999999999.99') or costo != costo.quantize(Decimal('0.01')):
                    raise ValueError('Costo inválido (máximo dos decimales)')
                cambios['costo_unitario'] = costo
            if 'activo' in datos:
                if type(datos['activo']) is not bool:
                    raise ValueError('Estado inválido')
                cambios['activo'] = int(datos['activo'])
        except ValueError as error:
            return jsonify({'error': str(error)}), 400
        conexion = None
        try:
            conexion = conectar()
            cursor = conexion.cursor()
            campos = ', '.join(f'`{campo}` = %s' for campo in cambios)
            cursor.execute(f'UPDATE ingredientes SET {campos} WHERE id_ingrediente = %s',
                           tuple(cambios.values()) + (id_ingrediente,))
            if cursor.rowcount == 0:
                cursor.execute('SELECT id_ingrediente FROM ingredientes WHERE id_ingrediente = %s', (id_ingrediente,))
                if cursor.fetchone() is None:
                    return jsonify({'error': 'Insumo no encontrado'}), 404
            conexion.commit()
            return jsonify({'success': True, 'message': 'Insumo actualizado'})
        except mysql.connector.IntegrityError:
            if conexion is not None:
                conexion.rollback()
            return jsonify({'error': 'Ya existe otro insumo con ese nombre'}), 409
        except mysql.connector.Error:
            if conexion is not None:
                conexion.rollback()
            return jsonify({'error': 'No se pudo actualizar el insumo'}), 500
        finally:
            if conexion is not None:
                conexion.close()

    return ejecutar()


@inventario_bp.get('/api/inventario/terminados')
def listar_terminados():
    from permisos import requerir_roles

    @requerir_roles('Almacen', 'Super Admin', 'Administrador')
    def ejecutar():
        conexion = None
        try:
            conexion = conectar()
            cursor = conexion.cursor(dictionary=True)
            cursor.execute("""
                SELECT p.id_producto, p.nombre, t.stock_actual, t.stock_minimo,
                       t.costo_unitario
                FROM inventario_productos_terminados t
                INNER JOIN productos p ON p.id_producto = t.id_producto
                ORDER BY p.nombre
            """)
            return jsonify([{
                **fila,
                'stock_actual': float(fila['stock_actual']),
                'stock_minimo': float(fila['stock_minimo']),
                'costo_unitario': float(fila['costo_unitario'])
            } for fila in cursor.fetchall()])
        except mysql.connector.Error:
            return jsonify({'error': 'No se pudo consultar el inventario de bebidas'}), 500
        finally:
            if conexion is not None:
                conexion.close()

    return ejecutar()


@inventario_bp.get('/api/inventario/terminados/movimientos')
def listar_movimientos_terminados():
    from permisos import requerir_roles

    @requerir_roles('Almacen', 'Super Admin', 'Administrador')
    def ejecutar():
        conexion = None
        try:
            conexion = conectar()
            cursor = conexion.cursor(dictionary=True)
            cursor.execute("""
                SELECT m.id_movimiento, p.nombre AS producto, m.tipo, m.cantidad,
                       m.stock_anterior, m.stock_nuevo, m.motivo, m.fecha
                FROM movimientos_productos_terminados m
                INNER JOIN productos p ON p.id_producto = m.id_producto
                ORDER BY m.id_movimiento DESC LIMIT 50
            """)
            resultado = cursor.fetchall()
            for fila in resultado:
                for campo in ('cantidad', 'stock_anterior', 'stock_nuevo'):
                    fila[campo] = float(fila[campo])
                fila['fecha'] = fila['fecha'].isoformat()
            return jsonify(resultado)
        except mysql.connector.Error:
            return jsonify({'error': 'No se pudieron consultar los movimientos de bebidas'}), 500
        finally:
            if conexion is not None:
                conexion.close()

    return ejecutar()


@inventario_bp.patch('/api/inventario/terminados/<int:id_producto>')
def editar_terminado(id_producto):
    from permisos import requerir_roles

    @requerir_roles('Almacen', 'Super Admin', 'Administrador')
    def ejecutar():
        datos = request.get_json(silent=True)
        if not isinstance(datos, dict) or set(datos) != {'stock_minimo', 'costo_unitario'}:
            return jsonify({'error': 'Envía stock_minimo y costo_unitario'}), 400
        try:
            minimo = decimal_positivo(datos['stock_minimo'], acepta_cero=True)
            costo = decimal_positivo(datos['costo_unitario'], acepta_cero=True)
            if costo > Decimal('9999999999.99') or costo != costo.quantize(Decimal('0.01')):
                raise ValueError('El costo admite hasta dos decimales')
        except ValueError as error:
            return jsonify({'error': str(error)}), 400
        conexion = None
        try:
            conexion = conectar()
            cursor = conexion.cursor()
            cursor.execute("""
                UPDATE inventario_productos_terminados
                SET stock_minimo = %s, costo_unitario = %s
                WHERE id_producto = %s
            """, (minimo, costo, id_producto))
            if cursor.rowcount == 0:
                cursor.execute('SELECT id_producto FROM inventario_productos_terminados WHERE id_producto = %s', (id_producto,))
                if cursor.fetchone() is None:
                    conexion.rollback()
                    return jsonify({'error': 'Bebida no encontrada'}), 404
            conexion.commit()
            return jsonify({'success': True})
        except mysql.connector.Error:
            if conexion is not None:
                conexion.rollback()
            return jsonify({'error': 'No se pudo editar la bebida'}), 500
        finally:
            if conexion is not None:
                conexion.close()

    return ejecutar()


@inventario_bp.post('/api/inventario/terminados/movimientos')
def registrar_movimiento_terminado():
    from permisos import requerir_roles

    @requerir_roles('Almacen', 'Super Admin', 'Administrador')
    def ejecutar():
        datos = request.get_json(silent=True)
        if not isinstance(datos, dict):
            return jsonify({'error': 'Solicitud JSON inválida'}), 400
        id_producto = datos.get('id_producto')
        tipo = datos.get('tipo')
        motivo = datos.get('motivo', '')
        if type(id_producto) is not int or id_producto <= 0 or tipo not in ('entrada', 'salida', 'ajuste'):
            return jsonify({'error': 'Producto o tipo de movimiento inválido'}), 400
        if not isinstance(motivo, str) or len(motivo.strip()) > 250:
            return jsonify({'error': 'Motivo inválido'}), 400
        try:
            cantidad = decimal_positivo(datos.get('cantidad'), acepta_cero=(tipo == 'ajuste'))
            if cantidad != cantidad.to_integral_value():
                raise ValueError('Las bebidas se registran en piezas enteras')
        except ValueError as error:
            return jsonify({'error': str(error)}), 400
        conexion = None
        try:
            conexion = conectar()
            conexion.start_transaction()
            cursor = conexion.cursor(dictionary=True)
            cursor.execute("""
                SELECT stock_actual FROM inventario_productos_terminados
                WHERE id_producto = %s FOR UPDATE
            """, (id_producto,))
            fila = cursor.fetchone()
            if fila is None:
                conexion.rollback()
                return jsonify({'error': 'Bebida no encontrada'}), 404
            anterior = fila['stock_actual']
            nuevo = (anterior + cantidad if tipo == 'entrada' else
                     anterior - cantidad if tipo == 'salida' else cantidad)
            if nuevo < 0 or nuevo > Decimal('999999999.999'):
                conexion.rollback()
                return jsonify({'error': 'Stock insuficiente o fuera de rango'}), 409
            if nuevo == anterior:
                conexion.rollback()
                return jsonify({'error': 'No hubo cambio de existencias'}), 400
            cantidad_movimiento = abs(nuevo - anterior) if tipo == 'ajuste' else cantidad
            cursor.execute("""
                UPDATE inventario_productos_terminados SET stock_actual = %s
                WHERE id_producto = %s
            """, (nuevo, id_producto))
            cursor.execute("""
                INSERT INTO movimientos_productos_terminados
                    (id_producto, tipo, cantidad, stock_anterior, stock_nuevo, motivo)
                VALUES (%s, %s, %s, %s, %s, %s)
            """, (id_producto, tipo, cantidad_movimiento, anterior, nuevo, motivo.strip() or None))
            conexion.commit()
            return jsonify({'success': True, 'stock_nuevo': float(nuevo)}), 201
        except mysql.connector.Error:
            if conexion is not None:
                conexion.rollback()
            return jsonify({'error': 'No se pudo registrar el movimiento. Verifica que aplicaste el SQL de esta fase'}), 500
        finally:
            if conexion is not None:
                conexion.close()

    return ejecutar()
