# Backend (Flask) - GestorDeLeads

Pequeña API en Flask para gestionar leads (ejemplo).

Nota: Esta plantilla soporta SQLite por defecto y MySQL si configuras `DATABASE_URL`.

Pasos rápidos (Windows):

1. Ir a la carpeta del backend:
   ```
   cd backend
   ```
2. Crear y activar un virtualenv:
   ```
   python -m venv venv
   venv\Scripts\activate
   ```
3. Instalar dependencias:
   ```
   pip install -r requirements.txt
   ```
4. Copiar `.env.example` a `.env` y ajustarlo si es necesario.
   - Ejemplo de `DATABASE_URL` para MySQL (usa PyMySQL):
     ```
     mysql+pymysql://user:password@localhost:3306/leads_db
     ```
   - Asegúrate de crear la base de datos MySQL y dar permisos al usuario antes de iniciar la app.
     Ejemplo con MySQL/MariaDB:
     ```sql
     CREATE DATABASE leads_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
     CREATE USER 'leads_user'@'%' IDENTIFIED BY 'tu_password';
     GRANT ALL PRIVILEGES ON leads_db.* TO 'leads_user'@'%';
     FLUSH PRIVILEGES;
     ```
5. Ejecutar la aplicación:
   ```
   python run.py
   ```

Endpoints de ejemplo:

- `GET /health` → comprobación
- `GET /leads` → lista de leads
- `POST /leads` → crear lead (JSON: `{"name":"...","telefono":"...","vehiculo":"...","clasificacion":"normal","estado":"nuevo","comentarios":"Nota opcional"}`)
  - Si `CLASSIFICATION_WEBHOOK_URL` está configurado, el backend enviará los datos al webhook para obtener la clasificación basada en `comentarios`. Si el webhook devuelve `clasificacion` (o `classification`), esa será usada (si es válida), de lo contrario se usará la clasificación enviada o el valor por defecto `normal`.

Autenticación (admin):

- `POST /auth/login` → login (JSON: `{"username":"admin","password":"admin"}` por defecto)
  - Devuelve `{"token":"..."}` *y* establece una cookie HttpOnly `access_token` con el JWT. Para llamadas desde el navegador usa `fetch(..., { credentials: 'include' })` para enviarla.
- `POST /auth/logout` → borra la cookie de sesión.
- `GET /auth/me` → obtiene info del usuario a partir del token (header `Authorization: Bearer <token>` o cookie `access_token`).
- Las credenciales por defecto se configuran con `ADMIN_USERNAME` y `ADMIN_PASSWORD`.

Crear admin localmente:

- Puedes crear/actualizar el usuario admin ejecutando:
  ```bash
  python admin.py
  ```
  - También puedes pasar `--username` y `--password`.

