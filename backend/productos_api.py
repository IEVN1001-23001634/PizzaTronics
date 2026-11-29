
from decimal import Decimal, InvalidOperation

import mysql.connector
from flask import Blueprint, jsonify, request

from permisos import requerir_roles
from config import (
    DB_HOST,
    DB_PORT,
    DB_USER,
    DB_PASSWORD,
    DB_NAME
)

productos_bp = Blueprint("productos", __name__)

CAMPOS = (
    "id_categoria",
    "nombre",
    "descripcion",
    "precio",
    "imagen",
    "disponibilidad"
)


def conectar():
    return mysql.connector.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASSWORD,
        database=DB_NAME
    )


def respuesta_producto(producto):
    if producto is None:
        return None

    producto["precio"] = float(producto["precio"])
    producto["disponibilidad"] = bool(
        producto["disponibilidad"]
    )

    if producto["fecha_creacion"]:
        producto["fecha_creacion"] = (
            producto["fecha_creacion"].isoformat()
        )

    producto["descripcion"] = producto["descripcion"] or ""
    producto["imagen"] = producto["imagen"] or ""

    return producto


def validar(datos):
    if not isinstance(datos, dict):
        raise ValueError("El cuerpo debe ser un objeto JSON")

    resultado = {}

    for campo in CAMPOS:
        if campo not in datos:
            continue

        valor = datos[campo]

        if campo == "id_categoria":
            if type(valor) is not int or valor <= 0:
                raise ValueError("Categoría inválida")

        elif campo == "nombre":
            if not isinstance(valor, str) or not valor.strip():
                raise ValueError("El nombre es obligatorio")
            valor = valor.strip()

            if len(valor) > 150:
                raise ValueError("El nombre es demasiado largo")

        elif campo in ("descripcion", "imagen"):
            if not isinstance(valor, str):
                raise ValueError(f"Campo inválido: {campo}")

        elif campo == "precio":
            try:
                if isinstance(valor, bool):
                    raise ValueError()

                valor = Decimal(str(valor))

                if not valor.is_finite() or valor < 0:
                    raise ValueError()

                if valor > Decimal("9999999999.99"):
                    raise ValueError()

                if valor != valor.quantize(Decimal("0.01")):
                    raise ValueError()

            except (InvalidOperation, ValueError, TypeError):
                raise ValueError("Precio inválido")

        elif campo == "disponibilidad":
            if not isinstance(valor, bool):
                raise ValueError("Disponibilidad inválida")

        resultado[campo] = valor

    return resultado


@productos_bp.get("/api/categorias")
def listar_categorias():
    conexion = None

    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)

        cursor.execute("""
            SELECT id_categoria, nombre
            FROM categorias
            ORDER BY id_categoria
        """)

        return jsonify(cursor.fetchall())

    except mysql.connector.Error:
        return jsonify({"error": "Error al consultar categorías"}), 500

    finally:
        if conexion is not None:
            conexion.close()


@productos_bp.get("/api/productos")
def listar_productos():
    conexion = None

    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)

        cursor.execute("""
            SELECT *
            FROM productos
            ORDER BY id_producto
        """)

        productos = [
            respuesta_producto(p)
            for p in cursor.fetchall()
        ]

        cursor.execute("SELECT id_categoria, nombre FROM categorias")
        categorias = {
            fila['id_categoria']: (fila['nombre'] or '').strip().lower()
            for fila in cursor.fetchall()
        }

        cursor.execute("""
            SELECT r.id_producto, r.cantidad, i.stock_actual, i.activo
            FROM recetas r
            LEFT JOIN ingredientes i ON i.id_ingrediente = r.id_ingrediente
        """)
        recetas = {}
        for fila in cursor.fetchall():
            recetas.setdefault(fila['id_producto'], []).append(fila)

        cursor.execute("""
            SELECT id_producto, stock_actual
            FROM inventario_productos_terminados
        """)
        terminados = {
            fila['id_producto']: fila['stock_actual']
            for fila in cursor.fetchall()
        }

        for producto in productos:
            id_producto = producto['id_producto']
            disponible = producto['disponibilidad']
            if categorias.get(producto['id_categoria']) == 'bebida':
                stock = terminados.get(id_producto)
                disponible = disponible and stock is not None and Decimal(str(stock)) >= 1
            else:
                receta = recetas.get(id_producto, [])
                disponible = disponible and bool(receta) and all(
                    fila['activo'] and fila['stock_actual'] is not None
                    and Decimal(str(fila['stock_actual'])) >= Decimal(str(fila['cantidad']))
                    for fila in receta
                )
            producto['disponible_para_venta'] = bool(disponible)

        return jsonify(productos)

    except mysql.connector.Error:
        return jsonify({"error": "Error al consultar productos"}), 500

    finally:
        if conexion is not None:
            conexion.close()


@productos_bp.get("/api/productos/<int:id_producto>")
def obtener_producto(id_producto):
    conexion = None

    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)

        cursor.execute(
            "SELECT * FROM productos WHERE id_producto = %s",
            (id_producto,)
        )

        producto = respuesta_producto(cursor.fetchone())

        if producto is None:
            return jsonify({"error": "Producto no encontrado"}), 404

        return jsonify(producto)

    except mysql.connector.Error:
        return jsonify({"error": "Error al consultar producto"}), 500

    finally:
        if conexion is not None:
            conexion.close()


@productos_bp.post("/api/productos")
@requerir_roles("Administrador")
def crear_producto():
    conexion = None

    try:
        datos = validar(request.get_json(silent=True))

        obligatorios = (
            "id_categoria",
            "nombre",
            "descripcion",
            "precio",
            "imagen",
            "disponibilidad"
        )

        if any(campo not in datos for campo in obligatorios):
            return jsonify({"error": "Faltan campos obligatorios"}), 400

        conexion = conectar()
        cursor = conexion.cursor()

        cursor.execute("""
            INSERT INTO productos
            (id_categoria, nombre, descripcion, precio,
             imagen, disponibilidad)
            VALUES (%s, %s, %s, %s, %s, %s)
        """, tuple(datos[campo] for campo in obligatorios))

        nuevo_id = cursor.lastrowid
        conexion.commit()

        cursor.close()
        cursor = conexion.cursor(dictionary=True)

        cursor.execute(
            "SELECT * FROM productos WHERE id_producto = %s",
            (nuevo_id,)
        )

        return jsonify(
            respuesta_producto(cursor.fetchone())
        ), 201

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except mysql.connector.IntegrityError:
        if conexion:
            conexion.rollback()
        return jsonify({"error": "Categoría inválida o dato duplicado"}), 409

    except mysql.connector.Error:
        if conexion:
            conexion.rollback()
        return jsonify({"error": "Error al crear producto"}), 500

    finally:
        if conexion is not None:
            conexion.close()


@productos_bp.put("/api/productos/<int:id_producto>")
@requerir_roles("Administrador")
def actualizar_producto(id_producto):
    conexion = None

    try:
        datos = validar(request.get_json(silent=True))

        if not datos:
            return jsonify({"error": "No hay datos para actualizar"}), 400

        conexion = conectar()
        cursor = conexion.cursor()

        campos = ", ".join(
            f"{campo} = %s" for campo in datos
        )

        valores = list(datos.values())
        valores.append(id_producto)

        cursor.execute(
            f"UPDATE productos SET {campos} WHERE id_producto = %s",
            tuple(valores)
        )

        if cursor.rowcount == 0:
            cursor.execute(
                "SELECT id_producto FROM productos WHERE id_producto = %s",
                (id_producto,)
            )

            if cursor.fetchone() is None:
                return jsonify({"error": "Producto no encontrado"}), 404

        conexion.commit()

        cursor.close()
        cursor = conexion.cursor(dictionary=True)

        cursor.execute(
            "SELECT * FROM productos WHERE id_producto = %s",
            (id_producto,)
        )

        return jsonify(
            respuesta_producto(cursor.fetchone())
        )

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except mysql.connector.IntegrityError:
        if conexion:
            conexion.rollback()
        return jsonify({"error": "Categoría inválida"}), 409

    except mysql.connector.Error:
        if conexion:
            conexion.rollback()
        return jsonify({"error": "Error al actualizar producto"}), 500

    finally:
        if conexion is not None:
            conexion.close()


@productos_bp.delete("/api/productos/<int:id_producto>")
@requerir_roles("Administrador")
def eliminar_producto(id_producto):
    conexion = None

    try:
        conexion = conectar()
        cursor = conexion.cursor()

        cursor.execute(
            "DELETE FROM productos WHERE id_producto = %s",
            (id_producto,)
        )

        if cursor.rowcount == 0:
            return jsonify({"error": "Producto no encontrado"}), 404

        conexion.commit()

        return jsonify({
            "success": True,
            "message": "Producto eliminado correctamente"
        })

    except mysql.connector.IntegrityError:
        if conexion:
            conexion.rollback()
        return jsonify({
            "error": "El producto tiene registros relacionados. Desactívalo en lugar de eliminarlo."
        }), 409

    except mysql.connector.Error:
        if conexion:
            conexion.rollback()
        return jsonify({"error": "Error al eliminar producto"}), 500

    finally:
        if conexion is not None:
            conexion.close()
