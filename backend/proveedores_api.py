from flask import Blueprint, jsonify, request
import mysql.connector
from config import DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME
from permisos import requerir_roles

proveedores_bp = Blueprint('proveedores', __name__)

def conectar():
    return mysql.connector.connect(host=DB_HOST, port=DB_PORT, user=DB_USER, password=DB_PASSWORD, database=DB_NAME)

@proveedores_bp.get('/api/proveedores')
@requerir_roles('Almacen', 'Administrador')
def listar():
    conexion = None
    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)
        cursor.execute("SELECT id_proveedor, nombre, contacto, telefono, estado FROM proveedores ORDER BY nombre")
        return jsonify(cursor.fetchall())
    except mysql.connector.Error:
        return jsonify({'error': 'No fue posible consultar proveedores.'}), 500
    finally:
        if conexion:
            conexion.close()

@proveedores_bp.post('/api/proveedores')
@requerir_roles('Almacen', 'Administrador')
def crear():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({'error': 'Datos inválidos.'}), 400
    nombre = data.get('nombre', '')
    contacto = data.get('contacto', '')
    telefono = data.get('telefono', '')
    if not isinstance(nombre, str) or not 2 <= len(nombre.strip()) <= 150:
        return jsonify({'error': 'Nombre de proveedor inválido.'}), 400
    if not isinstance(contacto, str) or len(contacto) > 150 or not isinstance(telefono, str) or len(telefono) > 20:
        return jsonify({'error': 'Datos de contacto inválidos.'}), 400
    conexion = None
    try:
        conexion = conectar()
        cursor = conexion.cursor()
        cursor.execute("INSERT INTO proveedores (nombre, contacto, telefono) VALUES (%s, %s, %s)", (nombre.strip(), contacto.strip() or None, telefono.strip() or None))
        conexion.commit()
        return jsonify({'id_proveedor': cursor.lastrowid, 'success': True}), 201
    except mysql.connector.Error:
        if conexion:
            conexion.rollback()
        return jsonify({'error': 'No se pudo registrar el proveedor.'}), 500
    finally:
        if conexion:
            conexion.close()

def validar_ids(datos):
    if not isinstance(datos, list) or len(datos) > 100 or any(type(x) is not int or x <= 0 for x in datos):
        raise ValueError('Selecciona proveedores válidos.')
    if len(set(datos)) != len(datos):
        raise ValueError('Hay proveedores repetidos.')
    return datos

@proveedores_bp.put('/api/inventario/<int:id_ingrediente>/proveedores')
@requerir_roles('Almacen', 'Administrador')
def asociar(id_ingrediente):
    data = request.get_json(silent=True)
    try:
        ids = validar_ids(data.get('proveedores') if isinstance(data, dict) else None)
    except ValueError as exc:
        return jsonify({'error': str(exc)}), 400
    conexion = None
    try:
        conexion = conectar()
        conexion.start_transaction()
        cursor = conexion.cursor(dictionary=True)
        cursor.execute('SELECT id_ingrediente FROM ingredientes WHERE id_ingrediente = %s FOR UPDATE', (id_ingrediente,))
        if not cursor.fetchone():
            conexion.rollback()
            return jsonify({'error': 'Insumo no encontrado.'}), 404
        if ids:
            cursor.execute('SELECT id_proveedor FROM proveedores WHERE estado = %s AND id_proveedor IN (' + ','.join(['%s']*len(ids)) + ')', tuple(['activo']+ids))
            if len(cursor.fetchall()) != len(ids):
                conexion.rollback()
                return jsonify({'error': 'Algún proveedor no está activo.'}), 400
        cursor.execute('DELETE FROM ingrediente_proveedores WHERE id_ingrediente = %s', (id_ingrediente,))
        if ids:
            cursor.executemany('INSERT INTO ingrediente_proveedores (id_ingrediente, id_proveedor) VALUES (%s,%s)', [(id_ingrediente, x) for x in ids])
        conexion.commit()
        return jsonify({'success': True})
    except mysql.connector.Error:
        if conexion:
            conexion.rollback()
        return jsonify({'error': 'No se pudieron asociar los proveedores.'}), 500
    finally:
        if conexion:
            conexion.close()
