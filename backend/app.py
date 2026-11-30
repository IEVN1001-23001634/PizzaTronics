
from flask import Flask, jsonify
from flask_cors import CORS
import mysql.connector

from config import (
    DB_HOST,
    DB_PORT,
    DB_USER,
    DB_PASSWORD,
    DB_NAME,
    FLASK_PORT
)

from productos_api import productos_bp
from pedidos_api import pedidos_bp
from auth_api import auth_bp
from empleados_api import empleados_bp
from inventario_api import inventario_bp
from recetas_api import recetas_bp
from reportes_api import reportes_bp
from ventas_api import ventas_bp
from clientes_api import clientes_bp
from reparto_api import reparto_bp
from proveedores_api import proveedores_bp


app = Flask(__name__)

import os

app.secret_key = os.environ["FLASK_SECRET_KEY"]
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"


# Orígenes permitidos: localhost y cualquier IP de red privada (10.x, 172.16-31.x,
# 192.168.x) o nombre *.local, en cualquier puerto, para poder usar la aplicación
# desde otros dispositivos de la red local. Orígenes adicionales: variable de
# entorno CORS_ORIGINS (separados por comas).
ORIGENES_PERMITIDOS = [
    r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    r"^https?://10\.\d{1,3}\.\d{1,3}\.\d{1,3}(:\d+)?$",
    r"^https?://192\.168\.\d{1,3}\.\d{1,3}(:\d+)?$",
    r"^https?://172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}(:\d+)?$",
    r"^https?://[a-zA-Z0-9-]+\.local(:\d+)?$",
]
ORIGENES_PERMITIDOS += [
    origen.strip()
    for origen in os.environ.get("CORS_ORIGINS", "").split(",")
    if origen.strip()
]

CORS(
    app,
    resources={r"/api/*": {"origins": ORIGENES_PERMITIDOS}},
    supports_credentials=True
)

app.register_blueprint(productos_bp)
app.register_blueprint(pedidos_bp)
app.register_blueprint(auth_bp)
app.register_blueprint(empleados_bp)
app.register_blueprint(inventario_bp)
app.register_blueprint(recetas_bp)
app.register_blueprint(reportes_bp)
app.register_blueprint(ventas_bp)
app.register_blueprint(clientes_bp)
app.register_blueprint(reparto_bp)
app.register_blueprint(proveedores_bp)


def conectar_db():
    return mysql.connector.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASSWORD,
        database=DB_NAME
    )


@app.get("/")
def inicio():
    return jsonify({
        "success": True,
        "name": "PizzaTronics API",
        "version": "1.0.0",
        "message": "Bienvenido al backend de PizzaTronics"
    })


@app.get("/api/health")
def health():
    return jsonify({
        "success": True,
        "message": "PizzaTronics API funcionando correctamente"
    })


@app.get("/api/database/status")
def database_status():
    conexion = None
    cursor = None

    try:
        conexion = conectar_db()
        cursor = conexion.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                DATABASE() AS base_datos,
                VERSION() AS version_mysql
            """
        )

        informacion = cursor.fetchone()

        cursor.execute("SHOW TABLES")

        tablas = [
            list(tabla.values())[0]
            for tabla in cursor.fetchall()
        ]

        return jsonify({
            "success": True,
            "database": informacion["base_datos"],
            "mysql_version": informacion["version_mysql"],
            "total_tablas": len(tablas),
            "tablas": tablas
        })

    except mysql.connector.Error:
        app.logger.exception("Error al conectar con MySQL")

        return jsonify({
            "success": False,
            "message": "No fue posible conectar con MySQL"
        }), 500

    finally:
        if cursor is not None:
            cursor.close()

        if conexion is not None and conexion.is_connected():
            conexion.close()


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=FLASK_PORT,
        debug=False
    )