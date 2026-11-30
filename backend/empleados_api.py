import hmac
import re
import secrets

import mysql.connector

from functools import wraps
from flask import Blueprint, jsonify, request, session
from werkzeug.security import generate_password_hash

from config import DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME

empleados_bp = Blueprint("empleados", __name__)


def conectar():
    return mysql.connector.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASSWORD,
        database=DB_NAME
    )


def error(mensaje, codigo=400):
    return jsonify({"error": mensaje}), codigo


def validar_texto(valor, campo, maximo, obligatorio=False):
    if valor is None and not obligatorio:
        return None

    if not isinstance(valor, str):
        raise ValueError(f"{campo} debe ser texto")

    texto = valor.strip()

    if obligatorio and not texto:
        raise ValueError(f"{campo} es obligatorio")

    if len(texto) > maximo:
        raise ValueError(f"{campo} supera {maximo} caracteres")

    return texto or None


def validar_password(valor):
    if not isinstance(valor, str):
        raise ValueError("Contraseña inválida")

    if len(valor) < 8 or len(valor) > 128:
        raise ValueError(
            "La contraseña debe contener entre 8 y 128 caracteres"
        )

    return generate_password_hash(valor)


def validar_correo(valor):
    correo = validar_texto(valor, "Correo", 150, True).lower()

    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", correo):
        raise ValueError("Correo electrónico inválido")

    return correo


def requerir_administrador(funcion):
    @wraps(funcion)
    def protegido(*args, **kwargs):
        id_empleado = session.get("id_empleado")

        if not id_empleado:
            return error("Debes iniciar sesión", 401)

        conexion = None

        try:
            conexion = conectar()
            cursor = conexion.cursor(dictionary=True)

            cursor.execute("""
                SELECT e.id_empleado, e.estado, r.nombre AS rol
                FROM empleados e
                INNER JOIN roles r ON r.id_rol = e.id_rol
                WHERE e.id_empleado = %s
            """, (id_empleado,))

            empleado = cursor.fetchone()

            if not empleado or empleado["estado"] != "activo":
                session.clear()
                return error("Sesión inválida", 401)

            if empleado["rol"].strip().lower() not in ("administrador", "super admin"):
                return error("Acceso exclusivo del Administrador", 403)

            if request.method in ("POST", "PUT", "PATCH", "DELETE"):
                token_sesion = session.get("empleados_csrf", "")
                token_recibido = request.headers.get("X-CSRF-Token", "")

                if (
                    not token_sesion
                    or not token_recibido
                    or not hmac.compare_digest(
                        token_sesion,
                        token_recibido
                    )
                ):
                    return error("Token de seguridad inválido", 403)

                if not request.is_json:
                    return error("Se requiere contenido JSON", 415)

            return funcion(*args, **kwargs)

        except mysql.connector.Error:
            return error("No se pudo validar la sesión", 500)

        finally:
            if conexion is not None:
                conexion.close()

    return protegido


def obtener_roles(cursor):
    cursor.execute("""
        SELECT id_rol, nombre, descripcion
        FROM roles
        ORDER BY id_rol
    """)
    return cursor.fetchall()


@empleados_bp.get("/api/empleados/csrf")
@requerir_administrador
def obtener_csrf():
    token = session.get("empleados_csrf")

    if not token:
        token = secrets.token_urlsafe(32)
        session["empleados_csrf"] = token

    return jsonify({"token": token})


@empleados_bp.get("/api/empleados/roles")
@requerir_administrador
def listar_roles():
    conexion = None

    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)

        return jsonify(obtener_roles(cursor))

    except mysql.connector.Error:
        return error("No se pudieron consultar los roles", 500)

    finally:
        if conexion is not None:
            conexion.close()


@empleados_bp.get("/api/empleados")
@requerir_administrador
def listar_empleados():
    conexion = None

    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                e.id_empleado,
                e.id_rol,
                e.nombre,
                e.apellido_paterno,
                e.apellido_materno,
                e.correo,
                e.telefono,
                e.estado,
                e.fecha_registro,
                r.nombre AS rol
            FROM empleados e
            INNER JOIN roles r ON r.id_rol = e.id_rol
            ORDER BY e.id_empleado ASC
        """)

        empleados = cursor.fetchall()

        for empleado in empleados:
            if empleado["fecha_registro"]:
                empleado["fecha_registro"] = (
                    empleado["fecha_registro"].isoformat()
                )

        return jsonify(empleados)

    except mysql.connector.Error:
        return error("No se pudieron consultar los empleados", 500)

    finally:
        if conexion is not None:
            conexion.close()


@empleados_bp.post("/api/empleados")
@requerir_administrador
def crear_empleado():
    conexion = None

    try:
        datos = request.get_json(silent=True)

        if not isinstance(datos, dict):
            return error("Datos inválidos")

        nombre = validar_texto(
            datos.get("nombre"), "Nombre", 100, True
        )
        apellido_paterno = validar_texto(
            datos.get("apellido_paterno"),
            "Apellido paterno",
            100,
            True
        )
        apellido_materno = validar_texto(
            datos.get("apellido_materno"),
            "Apellido materno",
            100
        )
        correo = validar_correo(datos.get("correo"))
        telefono = validar_texto(
            datos.get("telefono"), "Teléfono", 20
        )
        password_hash = validar_password(datos.get("password"))
        id_rol = datos.get("id_rol")

        if type(id_rol) is not int or id_rol <= 0:
            return error("Rol inválido")

        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)

        cursor.execute("""
            SELECT id_rol
            FROM roles
            WHERE id_rol = %s
        """, (id_rol,))

        if not cursor.fetchone():
            return error("El rol seleccionado no existe")

        cursor.execute("SELECT nombre FROM roles WHERE id_rol = %s", (id_rol,))
        rol_objetivo = cursor.fetchone()["nombre"].strip().lower()
        cursor.execute("""
            SELECT r.nombre AS rol FROM empleados e
            JOIN roles r ON r.id_rol = e.id_rol
            WHERE e.id_empleado = %s
        """, (session["id_empleado"],))
        rol_actor = cursor.fetchone()["rol"].strip().lower()
        if rol_objetivo == "super admin" and rol_actor != "super admin":
            return error("Solo Super Admin puede asignar ese rol", 403)

        cursor.execute("""
            INSERT INTO empleados (
                id_rol,
                nombre,
                apellido_paterno,
                apellido_materno,
                correo,
                telefono,
                password_hash,
                estado
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, 'activo')
        """, (
            id_rol,
            nombre,
            apellido_paterno,
            apellido_materno,
            correo,
            telefono,
            password_hash
        ))

        id_empleado = cursor.lastrowid
        conexion.commit()

        return jsonify({
            "success": True,
            "message": "Empleado registrado correctamente",
            "id_empleado": id_empleado
        }), 201

    except ValueError as excepcion:
        return error(str(excepcion))

    except mysql.connector.IntegrityError as excepcion:
        if conexion is not None:
            conexion.rollback()

        if excepcion.errno == 1062:
            return error("Ya existe un empleado con ese correo", 409)

        return error("No se pudo registrar el empleado", 409)

    except mysql.connector.Error:
        if conexion is not None:
            conexion.rollback()

        return error("No se pudo registrar el empleado", 500)

    finally:
        if conexion is not None:
            conexion.close()


@empleados_bp.patch("/api/empleados/<int:id_empleado>")
@requerir_administrador
def actualizar_empleado(id_empleado):
    conexion = None

    try:
        datos = request.get_json(silent=True)

        if not isinstance(datos, dict):
            return error("Datos inválidos")

        campos_permitidos = {
            "nombre",
            "apellido_paterno",
            "apellido_materno",
            "correo",
            "telefono",
            "id_rol",
            "estado"
        }

        if not datos or not set(datos).issubset(campos_permitidos):
            return error("Los campos enviados no son válidos")

        cambios = {}

        for campo, longitud, obligatorio in (
            ("nombre", 100, True),
            ("apellido_paterno", 100, True),
            ("apellido_materno", 100, False),
            ("telefono", 20, False)
        ):
            if campo in datos:
                cambios[campo] = validar_texto(
                    datos[campo],
                    campo.replace("_", " ").capitalize(),
                    longitud,
                    obligatorio
                )

        if "correo" in datos:
            cambios["correo"] = validar_correo(datos["correo"])

        if "id_rol" in datos:
            if type(datos["id_rol"]) is not int:
                return error("Rol inválido")

            cambios["id_rol"] = datos["id_rol"]

        if "estado" in datos:
            if datos["estado"] not in ("activo", "inactivo"):
                return error("Estado inválido")

            cambios["estado"] = datos["estado"]

        conexion = conectar()
        conexion.start_transaction()
        cursor = conexion.cursor(dictionary=True)

        cursor.execute("""
            SELECT e.id_empleado, e.id_rol, e.estado
            FROM empleados e
            WHERE e.id_empleado = %s
            FOR UPDATE
        """, (id_empleado,))

        empleado = cursor.fetchone()

        if not empleado:
            conexion.rollback()
            return error("Empleado no encontrado", 404)

        if "id_rol" in cambios:
            cursor.execute("""
                SELECT id_rol
                FROM roles
                WHERE id_rol = %s
            """, (cambios["id_rol"],))

            if not cursor.fetchone():
                conexion.rollback()
                return error("El rol seleccionado no existe")

        cursor.execute("""
            SELECT id_rol
            FROM roles
            WHERE nombre = 'Administrador'
            LIMIT 1
        """)

        administrador = cursor.fetchone()

        if not administrador:
            conexion.rollback()
            return error("No existe el rol Administrador", 500)

        id_rol_admin = administrador["id_rol"]

        cursor.execute("""
            SELECT r.nombre AS rol FROM empleados e
            JOIN roles r ON r.id_rol = e.id_rol
            WHERE e.id_empleado = %s
        """, (session["id_empleado"],))
        rol_actor = cursor.fetchone()["rol"].strip().lower()
        cursor.execute("SELECT id_rol FROM roles WHERE nombre = 'Super Admin' LIMIT 1")
        rol_super = cursor.fetchone()
        id_rol_super = rol_super["id_rol"] if rol_super else None

        if "id_rol" in cambios and cambios["id_rol"] == id_rol_super and rol_actor != "super admin":
            conexion.rollback()
            return error("Solo Super Admin puede asignar ese rol", 403)

        if empleado["id_rol"] == id_rol_super and rol_actor != "super admin":
            conexion.rollback()
            return error("Solo Super Admin puede modificar esa cuenta", 403)

        if id_empleado == session.get("id_empleado"):
            if cambios.get("estado") == "inactivo":
                conexion.rollback()
                return error(
                    "No puedes desactivar tu propia cuenta",
                    409
                )

            if (
                "id_rol" in cambios
                and cambios["id_rol"] != empleado["id_rol"]
            ):
                conexion.rollback()
                return error(
                    "No puedes cambiar tu propio rol",
                    409
                )

        if (
            empleado["id_rol"] == id_rol_admin
            and empleado["estado"] == "activo"
            and (
                cambios.get("estado") == "inactivo"
                or (
                    "id_rol" in cambios
                    and cambios["id_rol"] != id_rol_admin
                )
            )
        ):
            cursor.execute("""
                SELECT id_empleado
                FROM empleados
                WHERE id_rol = %s AND estado = 'activo'
                FOR UPDATE
            """, (id_rol_admin,))

            administradores = cursor.fetchall()

            if len(administradores) <= 1:
                conexion.rollback()
                return error(
                    "Debe existir al menos un Administrador activo",
                    409
                )

        if (
            id_rol_super is not None
            and empleado["id_rol"] == id_rol_super
            and empleado["estado"] == "activo"
            and (
                cambios.get("estado") == "inactivo"
                or ("id_rol" in cambios and cambios["id_rol"] != id_rol_super)
            )
        ):
            cursor.execute("""
                SELECT id_empleado FROM empleados
                WHERE id_rol = %s AND estado = 'activo'
                FOR UPDATE
            """, (id_rol_super,))
            if len(cursor.fetchall()) <= 1:
                conexion.rollback()
                return error("Debe existir al menos un Super Admin activo", 409)

        columnas = ", ".join(
            f"`{campo}` = %s" for campo in cambios
        )

        valores = list(cambios.values()) + [id_empleado]

        cursor.execute(
            f"UPDATE empleados SET {columnas} "
            "WHERE id_empleado = %s",
            tuple(valores)
        )

        conexion.commit()

        return jsonify({
            "success": True,
            "message": "Empleado actualizado correctamente"
        })

    except ValueError as excepcion:
        if conexion is not None:
            conexion.rollback()

        return error(str(excepcion))

    except mysql.connector.IntegrityError as excepcion:
        if conexion is not None:
            conexion.rollback()

        if excepcion.errno == 1062:
            return error("Ya existe un empleado con ese correo", 409)

        return error("No se pudo actualizar el empleado", 409)

    except mysql.connector.Error:
        if conexion is not None:
            conexion.rollback()

        return error("No se pudo actualizar el empleado", 500)

    finally:
        if conexion is not None:
            conexion.close()


@empleados_bp.put("/api/empleados/<int:id_empleado>/password")
@requerir_administrador
def cambiar_password(id_empleado):
    conexion = None

    try:
        datos = request.get_json(silent=True)

        if not isinstance(datos, dict):
            return error("Datos inválidos")

        password_hash = validar_password(datos.get("password"))

        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)
        cursor.execute("""
            SELECT r.nombre AS rol FROM empleados e
            JOIN roles r ON e.id_rol = r.id_rol
            WHERE e.id_empleado = %s
        """, (id_empleado,))
        objetivo = cursor.fetchone()
        cursor.execute("""
            SELECT r.nombre AS rol FROM empleados e
            JOIN roles r ON e.id_rol = r.id_rol
            WHERE e.id_empleado = %s
        """, (session["id_empleado"],))
        actor = cursor.fetchone()
        if objetivo and objetivo["rol"].strip().lower() == "super admin" and actor["rol"].strip().lower() != "super admin":
            return error("Solo Super Admin puede modificar esa cuenta", 403)

        cursor.execute("""
            UPDATE empleados
            SET password_hash = %s
            WHERE id_empleado = %s
        """, (password_hash, id_empleado))

        if cursor.rowcount == 0:
            conexion.rollback()
            return error("Empleado no encontrado", 404)

        conexion.commit()

        return jsonify({
            "success": True,
            "message": "Contraseña actualizada correctamente"
        })

    except ValueError as excepcion:
        return error(str(excepcion))

    except mysql.connector.Error:
        if conexion is not None:
            conexion.rollback()

        return error("No se pudo cambiar la contraseña", 500)

    finally:
        if conexion is not None:
            conexion.close()
