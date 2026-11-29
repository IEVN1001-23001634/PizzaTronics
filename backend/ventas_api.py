
from decimal import Decimal
from datetime import datetime

import mysql.connector
from flask import Blueprint, jsonify, request

from config import DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME
from permisos import requerir_roles

ventas_bp = Blueprint("ventas", __name__)


def conectar():
    return mysql.connector.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASSWORD,
        database=DB_NAME
    )


def preparar_venta(venta):
    for campo in ("subtotal", "iva", "total", "monto_cobrado"):
        if campo in venta and venta[campo] is not None:
            venta[campo] = float(venta[campo])

    if isinstance(venta.get("fecha"), datetime):
        venta["fecha"] = venta["fecha"].isoformat()

    return venta


@ventas_bp.get("/api/metodos-pago")
@requerir_roles("Administrador", "Cajero")
def listar_metodos():
    conexion = None

    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)

        cursor.execute("""
            SELECT id_metodo, nombre
            FROM metodos_pago
            WHERE activo = 1
            ORDER BY nombre
        """)

        return jsonify(cursor.fetchall())

    except mysql.connector.Error:
        return jsonify({
            "error": "No se pudieron consultar los métodos de pago"
        }), 500

    finally:
        if conexion is not None:
            conexion.close()


@ventas_bp.get("/api/ventas")
@requerir_roles("Administrador", "Cajero")
def listar_ventas():
    conexion = None

    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                v.id_venta,
                v.id_pedido,
                v.folio,
                v.fecha,
                v.subtotal,
                v.iva,
                v.total,
                v.estado,
                p.cliente_nombre,
                p.estado AS estado_pedido,
                COALESCE(SUM(
                    CASE
                        WHEN pg.estado = 'completado'
                        THEN pg.monto
                        ELSE 0
                    END
                ), 0) AS monto_cobrado
            FROM ventas v
            INNER JOIN pedidos p ON p.id_pedido = v.id_pedido
            LEFT JOIN pagos pg ON pg.id_venta = v.id_venta
            GROUP BY
                v.id_venta,
                v.id_pedido,
                v.folio,
                v.fecha,
                v.subtotal,
                v.iva,
                v.total,
                v.estado,
                p.cliente_nombre,
                p.estado
            ORDER BY v.fecha DESC, v.id_venta DESC
        """)

        ventas = [
            preparar_venta(venta)
            for venta in cursor.fetchall()
        ]

        return jsonify(ventas)

    except mysql.connector.Error:
        return jsonify({
            "error": "No se pudieron consultar las ventas"
        }), 500

    finally:
        if conexion is not None:
            conexion.close()


@ventas_bp.get("/api/ventas/pendientes")
@requerir_roles("Administrador", "Cajero")
def pedidos_pendientes_cobro():
    conexion = None

    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                p.id_pedido,
                p.folio,
                p.cliente_nombre,
                p.fecha,
                p.total,
                p.estado
            FROM pedidos p
            WHERE p.estado = 'entregado'
              AND NOT EXISTS (
                  SELECT 1
                  FROM ventas v
                  WHERE v.id_pedido = p.id_pedido
              )
            ORDER BY p.fecha DESC
        """)

        pedidos = cursor.fetchall()

        for pedido in pedidos:
            pedido["total"] = float(pedido["total"])
            pedido["fecha"] = pedido["fecha"].isoformat()

        return jsonify(pedidos)

    except mysql.connector.Error:
        return jsonify({
            "error": "No se pudieron consultar los pedidos pendientes"
        }), 500

    finally:
        if conexion is not None:
            conexion.close()


@ventas_bp.post("/api/ventas/cobrar")
@requerir_roles("Administrador", "Cajero")
def registrar_cobro():
    conexion = None

    try:
        datos = request.get_json(silent=True)

        if not isinstance(datos, dict):
            return jsonify({"error": "Datos inválidos"}), 400

        id_pedido = datos.get("id_pedido")
        id_metodo = datos.get("id_metodo")
        referencia = datos.get("referencia")

        if type(id_pedido) is not int or id_pedido <= 0:
            return jsonify({"error": "Pedido inválido"}), 400

        if type(id_metodo) is not int or id_metodo <= 0:
            return jsonify({"error": "Método de pago inválido"}), 400

        if referencia is not None:
            if not isinstance(referencia, str):
                return jsonify({"error": "Referencia inválida"}), 400

            referencia = referencia.strip() or None

            if referencia and len(referencia) > 150:
                return jsonify({"error": "Referencia demasiado larga"}), 400

        conexion = conectar()
        conexion.start_transaction()
        cursor = conexion.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                id_pedido,
                folio,
                subtotal,
                iva,
                total,
                estado
            FROM pedidos
            WHERE id_pedido = %s
            FOR UPDATE
        """, (id_pedido,))

        pedido = cursor.fetchone()

        if pedido is None:
            conexion.rollback()
            return jsonify({"error": "Pedido no encontrado"}), 404

        if pedido["estado"] != "entregado":
            conexion.rollback()
            return jsonify({
                "error": "El pedido debe estar entregado antes de registrar el cobro"
            }), 409

        cursor.execute("""
            SELECT id_venta
            FROM ventas
            WHERE id_pedido = %s
        """, (id_pedido,))

        if cursor.fetchone():
            conexion.rollback()
            return jsonify({
                "error": "Este pedido ya tiene una venta registrada"
            }), 409

        cursor.execute("""
            SELECT id_metodo, nombre
            FROM metodos_pago
            WHERE id_metodo = %s AND activo = 1
        """, (id_metodo,))

        metodo = cursor.fetchone()

        if metodo is None:
            conexion.rollback()
            return jsonify({
                "error": "Método de pago no disponible"
            }), 400

        total = Decimal(str(pedido["total"]))

        if total <= 0:
            conexion.rollback()
            return jsonify({"error": "Total inválido"}), 400

        folio = f"VEN-{id_pedido:08d}"

        cursor.execute("""
            INSERT INTO ventas (
                id_pedido,
                folio,
                subtotal,
                iva,
                total,
                estado
            )
            VALUES (%s, %s, %s, %s, %s, 'registrada')
        """, (
            id_pedido,
            folio,
            pedido["subtotal"],
            pedido["iva"],
            total
        ))

        id_venta = cursor.lastrowid

        cursor.execute("""
            INSERT INTO pagos (
                id_venta,
                id_metodo,
                monto,
                referencia,
                estado
            )
            VALUES (%s, %s, %s, %s, 'completado')
        """, (
            id_venta,
            id_metodo,
            total,
            referencia
        ))

        id_pago = cursor.lastrowid

        conexion.commit()

        return jsonify({
            "success": True,
            "message": "Cobro registrado correctamente",
            "id_venta": id_venta,
            "id_pago": id_pago,
            "id_pedido": id_pedido,
            "folio": folio,
            "total": float(total),
            "metodo": metodo["nombre"]
        }), 201

    except mysql.connector.Error:
        if conexion is not None:
            conexion.rollback()

        return jsonify({
            "error": "No se pudo registrar el cobro"
        }), 500

    finally:
        if conexion is not None:
            conexion.close()
