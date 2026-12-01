# PizzaTronics — entrega académica

Aplicación Angular con API Flask y MySQL. La entrega consta de cuatro ZIP complementarios, para un único repositorio Git. Extraer todos en la misma raíz, sin crear subcarpetas adicionales. Los dos bloques backend comparten `backend/` y no se ejecutan por separado.

## Preparación local (Windows)

1. En Laragon, iniciar MySQL. Importar `database/pizzatronics.sql` en una base nueva y vacía (no sobre la base de trabajo).
2. Abrir CMD en la raíz y preparar el backend:

```cmd
cd backend
python -m venv .venv
.venv\Scripts\activate.bat
pip install -r requirements.txt
copy .env.example .env
python -c "import secrets; print(secrets.token_hex(32))"
```

Editar `.env` con la clave generada en `FLASK_SECRET_KEY` y los datos de MySQL local. No subir `.env`. Crear las cuentas de prueba con `python crear_empleado.py` (una vez por rol requerido, contraseña de mínimo 12 caracteres). Luego ejecutar `python app.py`.

En otro CMD, desde la raíz:

```cmd
npm ci
npm start -- --host 0.0.0.0
```

Abrir `http://localhost:4200`, `/menu` o `/login`. Usar una versión de Node compatible con Angular 22 y el lockfile. Para producción:

```cmd
npm run build -- --configuration production
node configuracion/preparar-sw.cjs
```

El VirtualHost de ejemplo `configuracion/pizzatronics.conf` requiere adaptar la ruta del proyecto, instalar certificados locales propios y habilitar SSL, proxy, proxy_http y headers en Apache. No se incluyen claves privadas ni certificados. Servir `dist/pizzatronics/browser` y redirigir `/api` a Flask. Para HTTPS iniciar Flask con `python -c "from app import app; app.run(host='127.0.0.1', port=5000, debug=False)"`. El servidor de desarrollo Flask y CORS de red privada están orientados a una demostración local, no a exposición pública. Detener terminales con Ctrl+C.

## Git

Crear un repositorio privado vacío en GitHub, sin README inicial. Extraer primero el ZIP frontend (incluye `.gitignore`), después los dos ZIP backend y finalmente DB. Si se desean cuatro commits, agregar y confirmar cada bloque antes de extraer el siguiente. Desde la raíz:

```cmd
git init -b main
git add .gitignore src public configuracion angular.json package.json package-lock.json tsconfig*.json .editorconfig .prettierrc README.md docs/03-frontend.md
git commit -m "Frontend Angular y PWA"
git add backend/app.py backend/config.py backend/auth_api.py backend/permisos.py backend/crear_empleado.py backend/empleados_api.py backend/requirements.txt backend/.env.example docs/01-backend-core.md
git commit -m "Backend: autenticacion y configuracion"
git add backend docs/02-backend-operacion.md
git commit -m "Backend: modulos de operacion"
git add database docs/04-base-de-datos.md
git commit -m "Base de datos academica sin datos personales"
git status
git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
git push -u origin main
```

Revisar `git ls-files` antes del push. Si el repositorio ya existe, clonar primero y adaptar la rama/remoto; no forzar push. Los cuatro ZIP no se suben como binarios: se suben sus archivos extraídos. Compartir acceso al profesor si es privado.

## Alcance de la limpieza

Se excluyeron dependencias, entornos virtuales, compilaciones, cachés, respaldos de código, scripts antiguos, archivos personales de configuración y `.env` real. La base conserva estructura, catálogo, recetas, roles, unidades, métodos de pago y cantidades/costos de inventario de la simulación; no conserva empleados, clientes, proveedores, pedidos, pagos, ventas, historial, tokens ni movimientos. Se omitió también una imagen de prueba de recetas y su registro. Crear usuarios y proveedores de demostración desde la aplicación. El proyecto original no se modifica. No es una auditoría integral de seguridad ni una prueba de ejecución.
