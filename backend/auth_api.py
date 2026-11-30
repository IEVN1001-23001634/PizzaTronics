
import mysql.connector
from flask import Blueprint, jsonify, request, session
from werkzeug.security import check_password_hash

from config import DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME

auth_bp = Blueprint("auth", __name__)


def conectar():
    return mysql.connector.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASSWORD,
        database=DB_NAME
    )


def obtener_empleado(id_empleado):
    conexion = None

    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                e.id_empleado,
                e.id_rol,
                e.nombre,
                e.apellido_paterno,
                e.correo,
                e.estado,
                r.nombre AS rol
            FROM empleados e
            INNER JOIN roles r ON r.id_rol = e.id_rol
            WHERE e.id_empleado = %s
            """,
            (id_empleado,)
        )

        return cursor.fetchone()

    finally:
        if conexion is not None:
            conexion.close()


@auth_bp.post("/api/auth/login")
def login():
    datos = request.get_json(silent=True)

    if not isinstance(datos, dict):
        return jsonify({"error": "Datos inválidos"}), 400

    correo = datos.get("correo", "")
    password = datos.get("password", "")

    if not isinstance(correo, str) or not isinstance(password, str):
        return jsonify({"error": "Credenciales inválidas"}), 400

    correo = correo.strip().lower()

    if not correo or not password:
        return jsonify({
            "error": "Ingresa tu correo y contraseña"
        }), 400

    conexion = None

    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                e.id_empleado,
                e.id_rol,
                e.nombre,
                e.apellido_paterno,
                e.correo,
                e.password_hash,
                e.estado,
                r.nombre AS rol
            FROM empleados e
            INNER JOIN roles r ON r.id_rol = e.id_rol
            WHERE LOWER(e.correo) = %s
            """,
            (correo,)
        )

        empleado = cursor.fetchone()

        if (
            empleado is None
            or empleado["estado"] != "activo"
            or not check_password_hash(
                empleado["password_hash"],
                password
            )
        ):
            return jsonify({
                "error": "Correo o contraseña incorrectos"
            }), 401

        session.clear()
        session.permanent = True
        session["id_empleado"] = empleado["id_empleado"]

        return jsonify({
            "success": True,
            "usuario": {
                "id_empleado": empleado["id_empleado"],
                "nombre": empleado["nombre"],
                "apellido_paterno": empleado["apellido_paterno"],
                "correo": empleado["correo"],
                "id_rol": empleado["id_rol"],
                "rol": empleado["rol"]
            }
        })

    except mysql.connector.Error:
        return jsonify({
            "error": "No fue posible iniciar sesión"
        }), 500

    finally:
        if conexion is not None:
            conexion.close()


@auth_bp.get("/api/auth/me")
def sesion_actual():
    id_empleado = session.get("id_empleado")

    if not id_empleado:
        return jsonify({
            "authenticated": False
        }), 401

    try:
        empleado = obtener_empleado(id_empleado)

        if empleado is None or empleado["estado"] != "activo":
            session.clear()
            return jsonify({
                "authenticated": False
            }), 401

        return jsonify({
            "authenticated": True,
            "usuario": empleado
        })

    except mysql.connector.Error:
        return jsonify({
            "error": "No fue posible consultar la sesión"
        }), 500


@auth_bp.post("/api/auth/logout")
def logout():
    session.clear()

    return jsonify({
        "success": True,
        "message": "Sesión cerrada correctamente"
    })
