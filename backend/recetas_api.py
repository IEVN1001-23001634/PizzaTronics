from decimal import Decimal, InvalidOperation
from pathlib import Path
from uuid import uuid4

import mysql.connector
from flask import Blueprint, jsonify, request

from config import DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME
from permisos import requerir_roles

recetas_bp = Blueprint("recetas", __name__)


def conectar():
    return mysql.connector.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASSWORD,
        database=DB_NAME
    )


def decimal_valido(valor, positivo=False):
    if isinstance(valor, bool):
        raise ValueError("Cantidad inválida")

    try:
        numero = Decimal(str(valor))
    except (InvalidOperation, ValueError, TypeError):
        raise ValueError("Cantidad inválida")

    if not numero.is_finite():
        raise ValueError("Cantidad inválida")

    if positivo and numero <= 0:
        raise ValueError("La cantidad debe ser mayor que cero")

    if not positivo and numero < 0:
        raise ValueError("La cantidad no puede ser negativa")

    if numero > Decimal("999999999.999"):
        raise ValueError("Cantidad demasiado grande")

    if numero != numero.quantize(Decimal("0.001")):
        raise ValueError("La cantidad permite máximo tres decimales")

    return numero


@recetas_bp.get("/api/unidades")
def listar_unidades():
    conexion = None

    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)

        cursor.execute("""
            SELECT id_unidad, nombre, abreviatura
            FROM unidades_medida
            ORDER BY nombre
        """)

        return jsonify(cursor.fetchall())

    except mysql.connector.Error:
        return jsonify({"error": "No se pudieron consultar las unidades"}), 500

    finally:
        if conexion is not None:
            conexion.close()


@recetas_bp.get("/api/ingredientes")
def listar_ingredientes():
    conexion = None

    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                i.id_ingrediente,
                i.id_unidad,
                i.nombre,
                i.stock_actual,
                i.stock_minimo,
                i.costo_unitario,
                i.activo,
                u.abreviatura AS unidad
            FROM ingredientes i
            INNER JOIN unidades_medida u
                ON u.id_unidad = i.id_unidad
            ORDER BY i.nombre
        """)

        ingredientes = cursor.fetchall()

        for ingrediente in ingredientes:
            for campo in (
                "stock_actual",
                "stock_minimo",
                "costo_unitario"
            ):
                ingrediente[campo] = float(ingrediente[campo])

            ingrediente["activo"] = bool(ingrediente["activo"])

        return jsonify(ingredientes)

    except mysql.connector.Error:
        return jsonify({"error": "No se pudieron consultar los ingredientes"}), 500

    finally:
        if conexion is not None:
            conexion.close()


@recetas_bp.post("/api/ingredientes")
@requerir_roles("Almacen", "Administrador", "Super Admin")
def crear_ingrediente():
    conexion = None

    try:
        datos = request.get_json(silent=True)

        if not isinstance(datos, dict):
            return jsonify({"error": "Datos inválidos"}), 400

        nombre = datos.get("nombre")
        id_unidad = datos.get("id_unidad")

        if not isinstance(nombre, str) or not nombre.strip():
            return jsonify({"error": "Nombre obligatorio"}), 400

        nombre = nombre.strip()

        if len(nombre) > 150:
            return jsonify({"error": "Nombre demasiado largo"}), 400

        if type(id_unidad) is not int or id_unidad <= 0:
            return jsonify({"error": "Unidad inválida"}), 400

        stock_minimo = decimal_valido(datos.get("stock_minimo", 0))
        costo_unitario = decimal_valido(datos.get("costo_unitario", 0))

        if costo_unitario > Decimal("9999999999.99"):
            return jsonify({"error": "Costo demasiado alto"}), 400

        if costo_unitario != costo_unitario.quantize(Decimal("0.01")):
            return jsonify({"error": "El costo admite dos decimales"}), 400

        conexion = conectar()
        cursor = conexion.cursor()

        cursor.execute("""
            INSERT INTO ingredientes (
                id_unidad,
                nombre,
                stock_actual,
                stock_minimo,
                costo_unitario,
                activo
            )
            VALUES (%s, %s, 0, %s, %s, 1)
        """, (
            id_unidad,
            nombre,
            stock_minimo,
            costo_unitario
        ))

        id_ingrediente = cursor.lastrowid
        conexion.commit()

        return jsonify({
            "success": True,
            "id_ingrediente": id_ingrediente,
            "message": "Ingrediente registrado"
        }), 201

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except mysql.connector.IntegrityError:
        if conexion is not None:
            conexion.rollback()

        return jsonify({
            "error": "Ingrediente duplicado o unidad inexistente"
        }), 409

    except mysql.connector.Error:
        if conexion is not None:
            conexion.rollback()

        return jsonify({"error": "No se pudo registrar el ingrediente"}), 500

    finally:
        if conexion is not None:
            conexion.close()


@recetas_bp.get("/api/recetas/<int:id_producto>")
def consultar_receta(id_producto):
    conexion = None

    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                r.id_receta,
                r.id_producto,
                r.id_ingrediente,
                i.nombre AS ingrediente,
                r.cantidad,
                u.abreviatura AS unidad
            FROM recetas r
            INNER JOIN ingredientes i
                ON i.id_ingrediente = r.id_ingrediente
            INNER JOIN unidades_medida u
                ON u.id_unidad = i.id_unidad
            WHERE r.id_producto = %s
            ORDER BY i.nombre
        """, (id_producto,))

        receta = cursor.fetchall()

        for item in receta:
            item["cantidad"] = float(item["cantidad"])

        return jsonify(receta)

    except mysql.connector.Error:
        return jsonify({"error": "No se pudo consultar la receta"}), 500

    finally:
        if conexion is not None:
            conexion.close()


@recetas_bp.put("/api/recetas/<int:id_producto>")
@requerir_roles("Cocinero", "Super Admin")
def guardar_receta(id_producto):
    conexion = None

    try:
        datos = request.get_json(silent=True)

        if not isinstance(datos, dict):
            return jsonify({"error": "Datos inválidos"}), 400

        items = datos.get("ingredientes")

        if not isinstance(items, list) or not items:
            return jsonify({"error": "Agrega al menos un ingrediente"}), 400

        if len(items) > 100:
            return jsonify({"error": "Demasiados ingredientes"}), 400

        cantidades = {}

        for item in items:
            if not isinstance(item, dict):
                return jsonify({"error": "Ingrediente inválido"}), 400

            id_ingrediente = item.get("id_ingrediente")

            if type(id_ingrediente) is not int or id_ingrediente <= 0:
                return jsonify({"error": "Ingrediente inválido"}), 400

            if id_ingrediente in cantidades:
                return jsonify({"error": "Ingrediente duplicado"}), 400

            cantidades[id_ingrediente] = decimal_valido(
                item.get("cantidad"),
                positivo=True
            )

        conexion = conectar()
        cursor = conexion.cursor()
        conexion.start_transaction()

        cursor.execute(
            "SELECT p.id_producto FROM productos p JOIN categorias c ON c.id_categoria = p.id_categoria WHERE p.id_producto = %s AND c.nombre <> 'Bebida'",
            (id_producto,)
        )

        if cursor.fetchone() is None:
            conexion.rollback()
            return jsonify({"error": "Producto no encontrado"}), 404

        ids = list(cantidades)
        marcadores = ", ".join(["%s"] * len(ids))

        cursor.execute(
            f"""
            SELECT id_ingrediente
            FROM ingredientes
            WHERE activo = 1
              AND id_ingrediente IN ({marcadores})
            """,
            tuple(ids)
        )

        encontrados = {fila[0] for fila in cursor.fetchall()}

        if encontrados != set(ids):
            conexion.rollback()
            return jsonify({
                "error": "Hay ingredientes inexistentes o inactivos"
            }), 400

        cursor.execute(
            "DELETE FROM recetas WHERE id_producto = %s",
            (id_producto,)
        )

        cursor.executemany("""
            INSERT INTO recetas (
                id_producto,
                id_ingrediente,
                cantidad
            )
            VALUES (%s, %s, %s)
        """, [
            (id_producto, id_ingrediente, cantidad)
            for id_ingrediente, cantidad in cantidades.items()
        ])

        conexion.commit()

        return jsonify({
            "success": True,
            "message": "Receta guardada correctamente"
        })

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except mysql.connector.Error:
        if conexion is not None:
            conexion.rollback()

        return jsonify({"error": "No se pudo guardar la receta"}), 500

    finally:
        if conexion is not None:
            conexion.close()


@recetas_bp.get("/api/recetas")
@requerir_roles("Cocinero", "Almacen", "Administrador", "Super Admin")
def listar_recetas():
    conexion = None
    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)
        cursor.execute("""
            SELECT p.id_producto, p.nombre, c.nombre AS categoria,
                   COUNT(r.id_ingrediente) AS total_ingredientes
            FROM productos p
            INNER JOIN categorias c ON c.id_categoria = p.id_categoria
            LEFT JOIN recetas r ON r.id_producto = p.id_producto
            WHERE c.nombre <> 'Bebida'
            GROUP BY p.id_producto, p.nombre, c.nombre
            ORDER BY c.nombre, p.nombre
        """)
        return jsonify(cursor.fetchall())
    except mysql.connector.Error:
        return jsonify({"error": "No se pudo consultar el catálogo de recetas"}), 500
    finally:
        if conexion is not None:
            conexion.close()


@recetas_bp.delete("/api/recetas/<int:id_producto>")
@requerir_roles("Cocinero", "Super Admin")
def eliminar_receta(id_producto):
    conexion = None
    try:
        conexion = conectar()
        conexion.start_transaction()
        cursor = conexion.cursor()
        cursor.execute("""
            SELECT p.id_producto FROM productos p
            JOIN categorias c ON c.id_categoria = p.id_categoria
            WHERE p.id_producto = %s AND c.nombre <> 'Bebida'
            FOR UPDATE
        """, (id_producto,))
        if cursor.fetchone() is None:
            conexion.rollback()
            return jsonify({"error": "Producto no encontrado"}), 404
        cursor.execute("DELETE FROM recetas WHERE id_producto = %s", (id_producto,))
        eliminados = cursor.rowcount
        conexion.commit()
        return jsonify({"success": True, "message": "Receta eliminada", "ingredientes_eliminados": eliminados})
    except mysql.connector.Error:
        if conexion is not None:
            conexion.rollback()
        return jsonify({"error": "No se pudo eliminar la receta"}), 500
    finally:
        if conexion is not None:
            conexion.close()


@recetas_bp.get("/api/recetas/<int:id_producto>/imagen")
@requerir_roles("Cocinero", "Almacen", "Administrador", "Super Admin")
def consultar_imagen_receta(id_producto):
    conexion = None
    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)
        cursor.execute("SELECT imagen FROM receta_imagenes WHERE id_producto = %s", (id_producto,))
        fila = cursor.fetchone()
        return jsonify({"imagen": fila["imagen"] if fila else None})
    except mysql.connector.Error:
        return jsonify({"error": "No se pudo consultar la imagen de referencia"}), 500
    finally:
        if conexion is not None:
            conexion.close()


@recetas_bp.post("/api/recetas/<int:id_producto>/imagen")
@requerir_roles("Cocinero", "Super Admin")
def guardar_imagen_receta(id_producto):
    archivo = request.files.get("imagen")
    if archivo is None or not archivo.filename:
        return jsonify({"error": "Selecciona una imagen"}), 400
    extensiones = {".jpg": "jpg", ".jpeg": "jpg", ".png": "png", ".webp": "webp"}
    extension = Path(archivo.filename).suffix.lower()
    if extension not in extensiones:
        return jsonify({"error": "Solo se permiten JPG, PNG o WebP"}), 400
    contenido = archivo.read(5 * 1024 * 1024 + 1)
    if not contenido or len(contenido) > 5 * 1024 * 1024:
        return jsonify({"error": "La imagen no puede superar 5 MB"}), 400
    firmas_validas = {
        "jpg": contenido.startswith(bytes.fromhex("ffd8ff")),
        "png": contenido.startswith(bytes.fromhex("89504e470d0a1a0a")),
        "webp": contenido.startswith(b"RIFF") and contenido[8:12] == b"WEBP"
    }
    tipo = extensiones[extension]
    if not firmas_validas[tipo]:
        return jsonify({"error": "Archivo de imagen inválido"}), 400
    conexion = None
    destino = None
    try:
        conexion = conectar()
        cursor = conexion.cursor()
        cursor.execute("SELECT id_producto FROM productos WHERE id_producto = %s", (id_producto,))
        if cursor.fetchone() is None:
            return jsonify({"error": "Producto no encontrado"}), 404
        carpeta = Path(__file__).resolve().parent.parent / "public" / "images" / "recetas"
        carpeta.mkdir(parents=True, exist_ok=True)
        nombre = f"receta-{id_producto}-{uuid4().hex}.{tipo}"
        destino = carpeta / nombre
        destino.write_bytes(contenido)
        ruta = f"/images/recetas/{nombre}"
        cursor.execute("""
            INSERT INTO receta_imagenes (id_producto, imagen)
            VALUES (%s, %s)
            ON DUPLICATE KEY UPDATE imagen = VALUES(imagen)
        """, (id_producto, ruta))
        conexion.commit()
        return jsonify({"success": True, "imagen": ruta})
    except (mysql.connector.Error, OSError):
        if conexion is not None:
            conexion.rollback()
        if destino is not None:
            destino.unlink(missing_ok=True)
        return jsonify({"error": "No se pudo guardar la imagen de referencia"}), 500
    finally:
        if conexion is not None:
            conexion.close()
