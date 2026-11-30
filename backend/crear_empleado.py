
import getpass

import mysql.connector
from werkzeug.security import generate_password_hash

from config import DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME


def conectar():
    return mysql.connector.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASSWORD,
        database=DB_NAME
    )


def main():
    conexion = conectar()

    try:
        cursor = conexion.cursor(dictionary=True)

        cursor.execute(
            "SELECT id_rol, nombre FROM roles ORDER BY id_rol"
        )

        roles = cursor.fetchall()

        print("\nROLES DISPONIBLES")

        for rol in roles:
            print(f"{rol['id_rol']} - {rol['nombre']}")

        id_rol = int(input("\nID del rol: "))
        nombre = input("Nombre: ").strip()
        apellido = input("Apellido paterno: ").strip()
        apellido_materno = input("Apellido materno (opcional): ").strip()
        correo = input("Correo electrónico: ").strip().lower()
        telefono = input("Teléfono (opcional): ").strip()

        password = getpass.getpass("Contraseña: ")
        confirmacion = getpass.getpass("Confirmar contraseña: ")

        if id_rol not in [rol["id_rol"] for rol in roles]:
            raise ValueError("Rol no válido")

        if not nombre or not apellido or not correo:
            raise ValueError("Completa los campos obligatorios")

        if password != confirmacion:
            raise ValueError("Las contraseñas no coinciden")

        if len(password) < 12:
            raise ValueError("La contraseña debe tener al menos 12 caracteres")

        password_hash = generate_password_hash(
            password,
            method="scrypt"
        )

        cursor.execute(
            """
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
            """,
            (
                id_rol,
                nombre,
                apellido,
                apellido_materno or None,
                correo,
                telefono or None,
                password_hash
            )
        )

        conexion.commit()

        print("\nEmpleado registrado correctamente.")
        print(f"ID: {cursor.lastrowid}")
        print(f"Correo: {correo}")

    except (ValueError, mysql.connector.Error) as error:
        conexion.rollback()
        print(f"\nError: {error}")

    finally:
        conexion.close()


if __name__ == "__main__":
    main()