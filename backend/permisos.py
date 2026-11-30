from functools import wraps
from flask import jsonify, request, session

ROLES = {
    "ADMIN": 1,
    "CAJERO": 2,
    "COCINERO": 3,
    "REPARTIDOR": 4,
    "ALMACEN": 5,
    "SUPER_ADMIN": 6
}

def normalizar_rol(rol):
    import unicodedata

    texto = unicodedata.normalize("NFD", rol or "")

    return "".join(
        caracter for caracter in texto
        if unicodedata.category(caracter) != "Mn"
    ).strip().lower()


def requerir_roles(*roles_permitidos):
    def decorador(funcion):
        @wraps(funcion)
        def protegido(*args, **kwargs):
            id_empleado = session.get("id_empleado")

            if not id_empleado:
                return jsonify({
                    "error": "Debes iniciar sesión",
                    "code": "UNAUTHORIZED"
                }), 401

            from auth_api import obtener_empleado

            try:
                empleado = obtener_empleado(id_empleado)
            except Exception:
                return jsonify({
                    "error": "No fue posible verificar la sesión"
                }), 503

            if not empleado or empleado["estado"] != "activo":
                session.clear()

                return jsonify({
                    "error": "Sesión inválida o expirada"
                }), 401

            rol = normalizar_rol(empleado["rol"])

            permitidos = [
                normalizar_rol(item)
                for item in roles_permitidos
            ]

            if rol != "super admin" and rol not in permitidos:
                return jsonify({
                    "error": "No tienes permiso para esta operación",
                    "code": "FORBIDDEN"
                }), 403

            return funcion(*args, **kwargs)

        return protegido

    return decorador
