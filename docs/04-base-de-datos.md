# 04 — Base de datos con historial de demostración

Importar `database/pizzatronics.sql` en una base nueva y vacía, nunca sobre la base operativa.

Incluye 135 pedidos, 169 detalles, 678 cambios de estado, 94 ventas, 94 pagos, 383 movimientos de ingredientes y 41 movimientos de productos terminados. Se conservan estados, fechas, importes, folios, motivos y relaciones del historial original. También se conservan catálogo, recetas, inventario y relaciones con proveedores.

Se sustituyeron nombres y contactos de clientes, empleados y proveedores por datos de demostración; las direcciones y referencias de pago fueron sustituidas, y los tokens privados se regeneraron. Las seis cuentas históricas de empleados están inactivas y sin contraseñas utilizables; crear una cuenta nueva mediante `python crear_empleado.py` siguiendo el README general. Se conserva la exclusión de la imagen de prueba de recetas y su registro.

Esta versión sustituye al bloque 04 anterior. La descripción de limpieza del README general del frontend corresponde a la versión anterior de la base; este documento prevalece para el SQL actualizado.

Git: `git add database docs/04-base-de-datos.md` y `git commit -m "Database: historial de pedidos y datos de demostracion"`.

Validación: recuento de filas, referencias de claves foráneas y comprobación de integridad del ZIP. No se realizó una importación real en MySQL.
