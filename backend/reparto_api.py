from flask import Blueprint, jsonify, request
import mysql.connector
from config import DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME
from permisos import requerir_roles

reparto_bp = Blueprint('reparto', __name__)

def conectar():
    return mysql.connector.connect(host=DB_HOST, port=DB_PORT, user=DB_USER, password=DB_PASSWORD, database=DB_NAME)

@reparto_bp.get('/api/repartidor/entregas')
@requerir_roles('Repartidor')
def entregas():
    conexion = None
    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)
        cursor.execute("""
            SELECT p.id_pedido, p.folio, p.cliente_nombre, p.direccion_entrega,
                   p.fecha, p.estado, p.total, p.metodo_pago, c.telefono
            FROM pedidos p LEFT JOIN clientes c ON c.id_usuario = p.id_usuario
            WHERE p.canal = 'domicilio' AND p.estado = 'en_reparto'
            ORDER BY p.fecha ASC, p.id_pedido ASC
        """)
        registros = cursor.fetchall()
        if registros:
            ids = [r['id_pedido'] for r in registros]
            marcas = ','.join(['%s'] * len(ids))
            cursor.execute(f"""
                SELECT id_pedido, nombre, cantidad FROM pedido_detalles
                WHERE id_pedido IN ({marcas}) ORDER BY id_detalle
            """, tuple(ids))
            detalles = {}
            for detalle in cursor.fetchall():
                detalles.setdefault(detalle['id_pedido'], []).append({
                    'nombre': detalle['nombre'], 'cantidad': detalle['cantidad']
                })
        else:
            detalles = {}
        for registro in registros:
            registro['fecha'] = registro['fecha'].isoformat() if registro['fecha'] else None
            registro['total'] = float(registro['total'])
            registro['detalles'] = detalles.get(registro['id_pedido'], [])
        return jsonify(registros)
    except mysql.connector.Error:
        return jsonify({'error': 'No fue posible consultar las entregas.'}), 500
    finally:
        if conexion:
            conexion.close()

@reparto_bp.patch('/api/repartidor/entregas/<int:id_pedido>/entregar')
@requerir_roles('Repartidor')
def entregar(id_pedido):
    conexion = None
    try:
        conexion = conectar()
        conexion.start_transaction()
        cursor = conexion.cursor(dictionary=True)
        cursor.execute("""
            SELECT id_pedido FROM pedidos WHERE id_pedido = %s
              AND canal = 'domicilio' AND estado = 'en_reparto' FOR UPDATE
        """, (id_pedido,))
        if not cursor.fetchone():
            conexion.rollback()
            return jsonify({'error': 'La entrega ya no está disponible o cambió de estado.'}), 409
        cursor.execute("UPDATE pedidos SET estado = 'entregado' WHERE id_pedido = %s", (id_pedido,))
        cursor.execute("""
            INSERT INTO pedido_historial (id_pedido, estado_anterior, estado_nuevo)
            VALUES (%s, 'en_reparto', 'entregado')
        """, (id_pedido,))
        conexion.commit()
        return jsonify({'success': True, 'estado': 'entregado'})
    except mysql.connector.Error:
        if conexion:
            conexion.rollback()
        return jsonify({'error': 'No se pudo confirmar la entrega.'}), 500
    finally:
        if conexion:
            conexion.close()
