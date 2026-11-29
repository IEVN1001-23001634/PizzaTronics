"""API de gestión de clientes (tabla `clientes`).

Los clientes también se crean automáticamente al confirmar un pedido en
`pedidos_api.crear_cliente`; este módulo permite consultarlos, registrarlos,
editarlos, activarlos/desactivarlos y eliminarlos (solo si no tienen pedidos).
"""
import re

import mysql.connector
from flask import Blueprint, jsonify, request

from config import DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME
from permisos import requerir_roles

clientes_bp = Blueprint("clientes", __name__)

ROLES = ("Administrador", "Cajero")
CAMPOS_DIRECCION = ("calle", "numero", "colonia", "ciudad", "codigo_postal", "referencia")
LIMITES = {
    "nombre": 100, "apellido_paterno": 100, "apellido_materno": 100, "correo": 150,
    "telefono": 20, "calle": 150, "numero": 20, "colonia": 100, "ciudad": 100,
    "codigo_postal": 10, "referencia": 500,
}

SELECT_CLIENTES = """
    SELECT c.*, COUNT(p.id_pedido) AS total_pedidos, MAX(p.fecha) AS ultimo_pedido
    FROM clientes c
    LEFT JOIN pedidos p ON p.id_usuario = c.id_usuario
"""


def conectar():
    return mysql.connector.connect(
        host=DB_HOST, port=DB_PORT, user=DB_USER, password=DB_PASSWORD, database=DB_NAME
    )


def serializar(fila):
    return {
        "id_usuario": fila["id_usuario"],
        "nombre": fila["nombre"],
        "apellido_paterno": fila["apellido_paterno"],
        "apellido_materno": fila["apellido_materno"],
        "correo": fila["correo"],
        "telefono": fila["telefono"],
        "estado": fila["estado"],
        "fecha_registro": fila["fecha_registro"].isoformat() if fila["fecha_registro"] else None,
        "total_pedidos": int(fila.get("total_pedidos") or 0),
        "ultimo_pedido": fila["ultimo_pedido"].isoformat() if fila.get("ultimo_pedido") else None,
        "direccion": {
            "calle": fila["calle"] or "",
            "numero": fila["numero"] or "",
            "colonia": fila["colonia"] or "",
            "ciudad": fila["ciudad"] or "",
            "codigo_postal": fila["codigo_postal"] or "",
            "referencia": fila["referencia"] or "",
        },
    }


def texto(valor, campo):
    if valor is None:
        return ""
    if not isinstance(valor, str):
        raise ValueError("Los datos del cliente son inválidos.")
    valor = valor.strip()
    if len(valor) > LIMITES[campo]:
        raise ValueError(f"El campo {campo.replace('_', ' ')} es demasiado largo.")
    return valor


def validar(datos):
    if not isinstance(datos, dict):
        raise ValueError("Solicitud JSON inválida.")
    direccion = datos.get("direccion") or {}
    if not isinstance(direccion, dict):
        raise ValueError("Dirección inválida.")

    limpio = {c: texto(datos.get(c), c) for c in ("nombre", "apellido_paterno", "apellido_materno", "correo", "telefono")}
    limpio["correo"] = limpio["correo"].lower()
    for campo in CAMPOS_DIRECCION:
        limpio[campo] = texto(direccion.get(campo), campo)

    if len(limpio["nombre"]) < 2:
        raise ValueError("Ingresa el nombre del cliente.")
    if limpio["correo"] and not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", limpio["correo"]):
        raise ValueError("Ingresa un correo electrónico válido.")
    if not re.fullmatch(r"\+?[\d\s()-]{10,20}", limpio["telefono"]) or len(re.sub(r"\D", "", limpio["telefono"])) < 10:
        raise ValueError("Ingresa un teléfono válido de al menos 10 dígitos.")
    if limpio["codigo_postal"] and not re.fullmatch(r"\d{5}", limpio["codigo_postal"]):
        raise ValueError("El código postal debe tener 5 dígitos.")

    estado = datos.get("estado", "activo")
    if estado not in ("activo", "inactivo"):
        raise ValueError("Estado inválido.")
    limpio["estado"] = estado
    return limpio


def buscar_duplicado(cursor, datos, excluir_id=None):
    """Devuelve un mensaje si ya existe un cliente equivalente, o None."""
    excluir = excluir_id if excluir_id is not None else 0
    if datos["correo"]:
        cursor.execute(
            "SELECT id_usuario FROM clientes WHERE LOWER(correo) = %s AND id_usuario <> %s LIMIT 1",
            (datos["correo"], excluir),
        )
        if cursor.fetchone():
            return "Ya existe un cliente registrado con ese correo."
    cursor.execute(
        """SELECT id_usuario FROM clientes
           WHERE telefono = %s AND LOWER(TRIM(CONCAT_WS(' ', nombre, apellido_paterno, apellido_materno))) = %s
             AND id_usuario <> %s LIMIT 1""",
        (
            datos["telefono"],
            " ".join(filter(None, (datos["nombre"], datos["apellido_paterno"], datos["apellido_materno"]))).lower(),
            excluir,
        ),
    )
    if cursor.fetchone():
        return "Ya existe un cliente con el mismo nombre y teléfono."
    return None


def obtener(cursor, id_usuario):
    cursor.execute(SELECT_CLIENTES + " WHERE c.id_usuario = %s GROUP BY c.id_usuario", (id_usuario,))
    fila = cursor.fetchone()
    return serializar(fila) if fila else None


@clientes_bp.get("/api/clientes")
@requerir_roles(*ROLES)
def listar():
    conexion = None
    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)
        cursor.execute(SELECT_CLIENTES + " GROUP BY c.id_usuario ORDER BY c.id_usuario DESC")
        return jsonify([serializar(f) for f in cursor.fetchall()])
    except mysql.connector.Error:
        return jsonify({"error": "No fue posible consultar los clientes."}), 500
    finally:
        if conexion:
            conexion.close()


@clientes_bp.post("/api/clientes")
@requerir_roles(*ROLES)
def crear():
    conexion = None
    try:
        datos = validar(request.get_json(silent=True))
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)
        duplicado = buscar_duplicado(cursor, datos)
        if duplicado:
            return jsonify({"error": duplicado}), 409
        cursor.execute(
            """INSERT INTO clientes
               (nombre, apellido_paterno, apellido_materno, correo, telefono, estado,
                calle, numero, colonia, ciudad, codigo_postal, referencia)
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            (
                datos["nombre"], datos["apellido_paterno"], datos["apellido_materno"], datos["correo"],
                datos["telefono"], datos["estado"], datos["calle"], datos["numero"], datos["colonia"],
                datos["ciudad"], datos["codigo_postal"], datos["referencia"],
            ),
        )
        conexion.commit()
        return jsonify(obtener(cursor, cursor.lastrowid)), 201
    except ValueError as error:
        return jsonify({"error": str(error)}), 400
    except mysql.connector.Error:
        if conexion:
            conexion.rollback()
        return jsonify({"error": "No fue posible registrar el cliente."}), 500
    finally:
        if conexion:
            conexion.close()


@clientes_bp.put("/api/clientes/<int:id_usuario>")
@requerir_roles(*ROLES)
def actualizar(id_usuario):
    conexion = None
    try:
        datos = validar(request.get_json(silent=True))
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)
        if not obtener(cursor, id_usuario):
            return jsonify({"error": "Cliente no encontrado."}), 404
        duplicado = buscar_duplicado(cursor, datos, id_usuario)
        if duplicado:
            return jsonify({"error": duplicado}), 409
        cursor.execute(
            """UPDATE clientes SET nombre=%s, apellido_paterno=%s, apellido_materno=%s, correo=%s,
                   telefono=%s, estado=%s, calle=%s, numero=%s, colonia=%s, ciudad=%s,
                   codigo_postal=%s, referencia=%s
               WHERE id_usuario=%s""",
            (
                datos["nombre"], datos["apellido_paterno"], datos["apellido_materno"], datos["correo"],
                datos["telefono"], datos["estado"], datos["calle"], datos["numero"], datos["colonia"],
                datos["ciudad"], datos["codigo_postal"], datos["referencia"], id_usuario,
            ),
        )
        conexion.commit()
        return jsonify(obtener(cursor, id_usuario))
    except ValueError as error:
        return jsonify({"error": str(error)}), 400
    except mysql.connector.Error:
        if conexion:
            conexion.rollback()
        return jsonify({"error": "No fue posible actualizar el cliente."}), 500
    finally:
        if conexion:
            conexion.close()


@clientes_bp.patch("/api/clientes/<int:id_usuario>/estado")
@requerir_roles(*ROLES)
def cambiar_estado(id_usuario):
    conexion = None
    try:
        datos = request.get_json(silent=True)
        estado = datos.get("estado") if isinstance(datos, dict) else None
        if estado not in ("activo", "inactivo"):
            return jsonify({"error": "Estado inválido."}), 400
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)
        if not obtener(cursor, id_usuario):
            return jsonify({"error": "Cliente no encontrado."}), 404
        cursor.execute("UPDATE clientes SET estado = %s WHERE id_usuario = %s", (estado, id_usuario))
        conexion.commit()
        return jsonify(obtener(cursor, id_usuario))
    except mysql.connector.Error:
        if conexion:
            conexion.rollback()
        return jsonify({"error": "No fue posible cambiar el estado."}), 500
    finally:
        if conexion:
            conexion.close()


@clientes_bp.delete("/api/clientes/<int:id_usuario>")
@requerir_roles(*ROLES)
def eliminar(id_usuario):
    conexion = None
    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)
        cliente = obtener(cursor, id_usuario)
        if not cliente:
            return jsonify({"error": "Cliente no encontrado."}), 404
        if cliente["total_pedidos"] > 0:
            return jsonify({
                "error": "El cliente tiene pedidos registrados y no puede eliminarse. Márcalo como inactivo."
            }), 409
        cursor.execute("DELETE FROM clientes WHERE id_usuario = %s", (id_usuario,))
        conexion.commit()
        return jsonify({"success": True})
    except mysql.connector.Error:
        if conexion:
            conexion.rollback()
        return jsonify({"error": "No fue posible eliminar el cliente."}), 500
    finally:
        if conexion:
            conexion.close()
