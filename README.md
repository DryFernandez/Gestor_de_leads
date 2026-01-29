# GestorDeLeads

Una aplicación simple para capturar, clasificar y gestionar leads. Incluye:

- Backend en Flask con autenticación JWT por cookies, integración con webhook para clasificación automática y envío de notificaciones por SMTP.
- Frontend en Next.js (App Router) con diseño monocromático, dashboard, manejo de leads y settings.

---

## 🧰 Requisitos
- Python 3.10+ (backend)
- Node.js 18+ / npm (frontend)
- Base de datos: por defecto SQLite, compatible con MySQL (SQLAlchemy + PyMySQL)

---

## 🚀 Setup rápido (Desarrollo)

Backend

1. Crear virtualenv e instalar dependencias:

```bash
cd backend
python -m venv venv
# Windows
venv\Scripts\activate
# mac/linux
source venv/bin/activate
pip install -r requirements.txt
```

2. Copiar `.env.example` a `.env` y ajustar variables (DB, SMTP, CLASSIFICATION_WEBHOOK_URL, ADMIN_USERNAME/PASSWORD).

3. Si usas SQLite y agregaste el campo `convertido` después, ejecuta:

```bash
python add_convertido_column.py
```

4. Ejecutar servidor:

```bash
python run.py
```

Frontend

```bash
cd frontend
npm install
npm run dev
```

Abre `http://localhost:3000` (frontend) y `http://localhost:5000` (backend).

---

## 🔐 Autenticación
Login via `POST /auth/login` (cookie HttpOnly con access/refresh tokens). Las peticiones protegidas usan el decorador `@jwt_required`.

---

## 📦 Endpoints principales (resumen)
- GET /health
- POST /auth/login, POST /auth/refresh, POST /auth/logout, GET /auth/me
- GET /leads, POST /leads, PUT /leads/:id, DELETE /leads/:id, POST /leads/:id/convert
- GET /users (protegido)
- GET /settings, POST /settings (protegido)
- POST /_debug/webhook (protegido) — reenvía payload al webhook configurado para depuración

Ver `docs/PROJECT_DOCS.md` para la documentación completa de API y flujos.

---

## 🔁 Webhook de clasificación
- Configurar `CLASSIFICATION_WEBHOOK_URL` en `.env` (ej: URL de ngrok). El servicio envía `{ name, telefono, vehiculo, comentarios, estado }` y espera un JSON con `clasificacion` o `classification`.
- El backend registra respuestas de webhook en la consola para depuración.

---

## 📧 Notificaciones por email
Configura `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` en `.env` para enviar emails cuando se cree un lead y haya `notification_email` configurado.

---

## 🧪 Tests y mejoras sugeridas
- Actualmente no hay tests automáticos integrados. Se recomienda añadir `pytest` y tests para auth/leads/settings.
- Mejoras pendientes: cola para reintentos de webhook (Celery/RQ), logs persistentes de webhooks, migraciones con Flask-Migrate.

---

## 🤝 Contribuir
1. Hacer fork y branch con la feature/bugfix.
2. Abrir PR con descripción y pruebas.

---

Si quieres, puedo añadir CI básico, tests de integración o una sección de despliegue (Docker / Heroku / Fly) — dime cuál prefieres.
