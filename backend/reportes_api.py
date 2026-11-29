
from datetime import date, datetime
from io import BytesIO
from decimal import Decimal

import mysql.connector
from flask import Blueprint, jsonify, session, send_file

from config import DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME

reportes_bp = Blueprint("reportes", __name__)


def conectar():
    return mysql.connector.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASSWORD,
        database=DB_NAME
    )


def convertir(valor):
    if isinstance(valor, Decimal):
        return float(valor)

    if isinstance(valor, (date, datetime)):
        return valor.isoformat()

    return valor


def consultar(cursor, sql, parametros=()):
    cursor.execute(sql, parametros)

    return [
        {
            clave: convertir(valor)
            for clave, valor in fila.items()
        }
        for fila in cursor.fetchall()
    ]


@reportes_bp.get("/api/reportes/gerencia")
def gerencia(completo=False):
    empleado_id = session.get("id_empleado")

    if not empleado_id:
        return jsonify({
            "error": "Debes iniciar sesión"
        }), 401

    conexion = None

    try:
        conexion = conectar()
        cursor = conexion.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                e.estado,
                r.nombre AS rol
            FROM empleados e
            INNER JOIN roles r ON r.id_rol = e.id_rol
            WHERE e.id_empleado = %s
        """, (empleado_id,))

        empleado = cursor.fetchone()

        if empleado is None or empleado["estado"] != "activo":
            session.clear()

            return jsonify({
                "error": "Sesión inválida"
            }), 401



        if empleado["rol"].strip().lower() not in ("administrador", "super admin"):
            return jsonify({
                "error": "Acceso restringido"
            }), 403

        hoy = date.today()
        inicio_mes = hoy.replace(day=1)


        mes_inicio = hoy.month - 2
        anio_inicio = hoy.year

        if mes_inicio <= 0:
            mes_inicio += 12
            anio_inicio -= 1

        inicio_periodo = date(anio_inicio, mes_inicio, 1)

        resumen = consultar(cursor, """
            SELECT
                (
                    SELECT COUNT(*)
                    FROM empleados
                    WHERE estado = 'activo'
                ) AS empleados_activos,

                (
                    SELECT COUNT(*)
                    FROM productos
                ) AS productos_activos,

                (
                    SELECT COUNT(*)
                    FROM pedidos
                    WHERE fecha >= %s
                ) AS pedidos_mes,

                (
                    SELECT COALESCE(SUM(pg.monto), 0)
                    FROM pagos pg
                    INNER JOIN ventas v
                        ON v.id_venta = pg.id_venta
                    WHERE pg.estado = 'completado'
                      AND v.fecha >= %s
                ) AS cobrado_mes
        """, (inicio_mes, inicio_mes))[0]

        pedidos = consultar(cursor, """
            SELECT
                id_pedido,
                folio,
                cliente_nombre,
                fecha,
                total,
                estado
            FROM pedidos
            ORDER BY fecha DESC, id_pedido DESC
            LIMIT %s
        """, (10000 if completo else 25,))

        ventas = consultar(cursor, """
            SELECT
                v.id_venta,
                v.folio,
                v.fecha,
                v.total,
                p.cliente_nombre,

                COALESCE(
                    SUM(
                        CASE
                            WHEN pg.estado = 'completado'
                            THEN pg.monto
                            ELSE 0
                        END
                    ), 0
                ) AS cobrado,

                COALESCE(
                    GROUP_CONCAT(
                        DISTINCT CASE
                            WHEN pg.estado = 'completado'
                            THEN mp.nombre
                        END
                        ORDER BY mp.nombre
                        SEPARATOR ', '
                    ),
                    'Sin pago'
                ) AS metodos

            FROM ventas v

            INNER JOIN pedidos p
                ON p.id_pedido = v.id_pedido

            LEFT JOIN pagos pg
                ON pg.id_venta = v.id_venta

            LEFT JOIN metodos_pago mp
                ON mp.id_metodo = pg.id_metodo

            GROUP BY
                v.id_venta,
                v.folio,
                v.fecha,
                v.total,
                p.cliente_nombre

            ORDER BY v.fecha DESC, v.id_venta DESC
            LIMIT %s
        """, (10000 if completo else 25,))

        
        
        meses = consultar(cursor, """
            SELECT
                CONCAT(YEAR(v.fecha), '-', LPAD(MONTH(v.fecha), 2, '0')) AS mes,
                COUNT(DISTINCT v.id_venta) AS ventas,
                COALESCE(
                    SUM(
                        CASE
                            WHEN pg.estado = 'completado'
                            THEN pg.monto
                            ELSE 0
                        END
                    ), 0
                ) AS ingresos
            FROM ventas v
            LEFT JOIN pagos pg
                ON pg.id_venta = v.id_venta
            WHERE v.fecha >= %s
            GROUP BY CONCAT(YEAR(v.fecha), '-', LPAD(MONTH(v.fecha), 2, '0'))
            ORDER BY mes ASC
        """, (inicio_periodo,))

        metodos = consultar(cursor, """
            SELECT
                mp.nombre AS metodo,

                COUNT(pg.id_pago) AS operaciones,

                COALESCE(
                    SUM(pg.monto), 0
                ) AS ingresos

            FROM pagos pg

            INNER JOIN metodos_pago mp
                ON mp.id_metodo = pg.id_metodo

            INNER JOIN ventas v
                ON v.id_venta = pg.id_venta

            WHERE pg.estado = 'completado'
              AND v.fecha >= %s

            GROUP BY
                mp.id_metodo,
                mp.nombre

            ORDER BY ingresos DESC
        """, (inicio_periodo,))

        cancelaciones = consultar(cursor, """
            SELECT
                p.id_pedido,
                p.folio,
                p.cliente_nombre,
                p.canal,
                p.fecha AS fecha_pedido,
                h.fecha_cancelacion AS fecha_cancelacion,
                p.motivo_cancelacion,
                p.cancelado_por,
                NULLIF(TRIM(CONCAT_WS(' ', e.nombre, e.apellido_paterno, e.apellido_materno)), '') AS responsable,
                p.total
            FROM pedidos p
            LEFT JOIN (
                SELECT id_pedido, MAX(fecha) AS fecha_cancelacion
                FROM pedido_historial
                WHERE estado_nuevo = 'cancelado'
                GROUP BY id_pedido
            ) h ON h.id_pedido = p.id_pedido
            LEFT JOIN empleados e ON e.id_empleado = p.cancelado_por
            WHERE p.estado = 'cancelado'
            ORDER BY fecha_cancelacion DESC, p.id_pedido DESC
            LIMIT %s
        """, (10000 if completo else 100,))

        resumen_cancelaciones = consultar(cursor, """
            SELECT
                COUNT(*) AS cantidad,
                COALESCE(SUM(total), 0) AS importe
            FROM pedidos
            WHERE estado = 'cancelado'
        """)[0]

        empleados = consultar(cursor, """
            SELECT
                e.id_empleado,
                e.nombre,
                e.apellido_paterno,
                r.nombre AS rol,
                e.estado,
                e.fecha_registro

            FROM empleados e

            INNER JOIN roles r
                ON r.id_rol = e.id_rol

            ORDER BY e.id_empleado
        """)

        return jsonify({
            "resumen": resumen,
            "pedidos": pedidos,
            "ventas": ventas,
            "meses": meses,
            "metodos": metodos,
            "empleados": empleados,
            "cancelaciones": cancelaciones,
            "resumen_cancelaciones": resumen_cancelaciones
        })

    except mysql.connector.Error as e:
        print(
            f"[REPORTES MYSQL ERROR] {e}",
            flush=True
        )

        return jsonify({
            "error": "No se pudo consultar el reporte gerencial"
        }), 500

    finally:
        if conexion is not None:
            conexion.close()
@reportes_bp.get('/api/reportes/gerencia/excel')
def gerencia_excel():
    try:
        import xlsxwriter
    except ImportError:
        return jsonify({
            'error': 'La exportación Excel no está disponible. Instala XlsxWriter en el entorno de Flask.'
        }), 503

    respuesta = gerencia(completo=True)
    if isinstance(respuesta, tuple):
        return respuesta

    datos = respuesta.get_json()
    contenido = BytesIO()
    libro = xlsxwriter.Workbook(contenido, {'in_memory': True})
    encabezado = libro.add_format({
        'bold': True,
        'font_color': '#FFFFFF',
        'bg_color': '#4B145B',
        'border': 0,
        'valign': 'vcenter'
    })
    titulo = libro.add_format({
        'bold': True,
        'font_size': 15,
        'font_color': '#4B145B'
    })
    dinero = libro.add_format({'num_format': '$#,##0.00;[Red]($#,##0.00)'})
    cabeceras = [
        ('Resumen', ['Indicador', 'Valor'], [
            ['Ingresos cobrados del mes', datos['resumen']['cobrado_mes']],
            ['Pedidos del mes', datos['resumen']['pedidos_mes']],
            ['Empleados activos', datos['resumen']['empleados_activos']],
            ['Productos activos', datos['resumen']['productos_activos']]
        ], [1]),
        ('Ventas por mes', ['Mes', 'Ventas', 'Ingresos cobrados'], [
            [item['mes'], item['ventas'], item['ingresos']]
            for item in datos['meses']
        ], [2]),
        ('Metodos de pago', ['Método', 'Pagos', 'Importe'], [
            [item['metodo'], item['operaciones'], item['ingresos']]
            for item in datos['metodos']
        ], [2]),
        ('Historial ventas', ['Folio', 'Cliente', 'Fecha', 'Total', 'Cobrado', 'Método'], [
            [item['folio'], item['cliente_nombre'], item['fecha'], item['total'], item['cobrado'], item['metodos']]
            for item in datos['ventas']
        ], [3, 4]),
        ('Historial pedidos', ['Folio', 'Cliente', 'Fecha', 'Total', 'Estado'], [
            [item['folio'], item['cliente_nombre'], item['fecha'], item['total'], item['estado']]
            for item in datos['pedidos']
        ], [3]),
        ('Cancelaciones', ['Folio', 'Cliente', 'Modalidad', 'Fecha de pedido', 'Fecha de cancelación', 'Importe', 'Responsable', 'ID empleado', 'Motivo'], [
            [item['folio'], item['cliente_nombre'], item['canal'], item['fecha_pedido'], item['fecha_cancelacion'], item['total'], item['responsable'], item['cancelado_por'], item['motivo_cancelacion']]
            for item in datos['cancelaciones']
        ], [5]),
        ('Personal y roles', ['Nombre', 'Apellido', 'Rol', 'Estado', 'Fecha de registro'], [
            [item['nombre'], item['apellido_paterno'], item['rol'], item['estado'], item['fecha_registro']]
            for item in datos['empleados']
        ], [])
    ]

    for nombre, columnas, filas, monetarias in cabeceras:
        hoja = libro.add_worksheet(nombre)
        hoja.hide_gridlines(2)
        hoja.set_tab_color('#E84F18')
        hoja.set_row(0, 29)
        hoja.write(0, 0, f'PizzaTronics | {nombre}', titulo)
        hoja.write(1, 0, 'Información consultada del sistema de gestión')
        hoja.set_row(3, 24)
        hoja.freeze_panes(4, 0)
        hoja.set_column(0, len(columnas) - 1, 23)
        for columna, nombre_columna in enumerate(columnas):
            hoja.write(3, columna, nombre_columna, encabezado)
        for indice_fila, valores in enumerate(filas, start=4):
            for indice_columna, valor in enumerate(valores):
                if isinstance(valor, (int, float)):
                    hoja.write_number(
                        indice_fila, indice_columna, valor,
                        dinero if indice_columna in monetarias else None
                    )
                else:
                    texto = '' if valor is None else str(valor)
                    hoja.write_string(indice_fila, indice_columna, texto)
        hoja.autofilter(3, 0, max(4, 3 + len(filas)), len(columnas) - 1)

    libro.close()
    contenido.seek(0)
    return send_file(
        contenido,
        mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        as_attachment=True,
        download_name=f'PizzaTronics_Reporte_Gerencial_{date.today().isoformat()}.xlsx'
    )
