# API de Tareas: Node.js + Express + MongoDB

API REST para gestionar tareas, con registro y login de usuarios, autenticación con JWT y una ruta protegida por rol (`admin`). Proyecto final del curso Node.js + MongoDB. No tiene frontend: se prueba con EchoAPI o Postman.

## Colecciones

| Colección | Campos | Notas |
|---|---|---|
| `users` | `name`, `email` (único), `password` (hash bcrypt), `role` (`user` \| `admin`) | La contraseña nunca se devuelve |
| `tasks` | `title` (obligatorio), `description`, `status` (`pendiente` \| `en_progreso` \| `completada`), `priority` (`baja` \| `media` \| `alta`), `dueDate`, `owner` (ref. a `users`) | `owner` se toma del token. El listado y el detalle traen el nombre y el email del dueño (`populate`) |

## Tecnologías

Node.js 18+, Express 4, MongoDB con Mongoose, Zod (validación), bcryptjs (contraseñas), jsonwebtoken (JWT), dotenv.

## Instalación y ejecución

```bash
git clone <url-del-repo>
cd api-tareas
npm install
cp .env.example .env        # en Windows: copy .env.example .env
# edita .env con tu MONGODB_URI y un JWT_SECRET propio
npm run seed:admin          # crea el usuario admin definido en .env
npm run dev                 # o: npm start
```

La API queda en `http://localhost:3000`.

## Variables de entorno

| Variable | Descripción | Ejemplo |
|---|---|---|
| `PORT` | Puerto del servidor | `3000` |
| `MONGODB_URI` | Conexión a MongoDB (local o Atlas) | `mongodb://127.0.0.1:27017/api_tareas` |
| `JWT_SECRET` | Secreto para firmar los tokens | cadena larga y aleatoria |
| `JWT_EXPIRES_IN` | Caducidad del token | `1h` |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Datos del admin que crea `npm run seed:admin` | `admin@example.com` |

El archivo `.env` está en `.gitignore` y nunca se sube al repositorio.

## Endpoints

Base: `/api`. Las rutas con token llevan la cabecera `Authorization: Bearer <token>`.

| Método | Ruta | Token | Rol | Descripción | Respuestas |
|---|---|---|---|---|---|
| POST | `/auth/register` | No | — | Registrar usuario (siempre con rol `user`) | 201, 400, 409 |
| POST | `/auth/login` | No | — | Login, devuelve el JWT | 200, 400, 401 |
| GET | `/auth/me` | Sí | — | Datos del usuario del token | 200, 401 |
| GET | `/tasks` | No | — | Listar tareas (con filtros y paginación) | 200, 400 |
| GET | `/tasks/:id` | No | — | Ver una tarea | 200, 404 |
| POST | `/tasks` | Sí | — | Crear una tarea | 201, 400, 401 |
| PATCH / PUT | `/tasks/:id` | Sí | dueño o admin | Editar una tarea | 200, 400, 401, 403, 404 |
| DELETE | `/tasks/:id` | Sí | `admin` | Eliminar una tarea | 200, 401, 403, 404 |

### Filtros del listado

`GET /api/tasks?status=pendiente&priority=alta&search=informe&page=1&limit=10`

- `status`: `pendiente`, `en_progreso` o `completada`
- `priority`: `baja`, `media` o `alta`
- `search`: busca dentro del título (no distingue mayúsculas)
- `page` y `limit`: paginación (`limit` máximo 100)

### Ejemplos

Registro:

```json
POST /api/auth/register
{ "name": "Ana", "email": "ana@example.com", "password": "Secreta123" }
```

Crear tarea:

```json
POST /api/tasks
Authorization: Bearer <token>
{ "title": "Preparar la demo", "description": "Ensayar los 4 pasos", "priority": "alta", "dueDate": "2026-12-15" }
```

Formato de error (siempre JSON, sin trazas):

```json
{
  "error": "Datos inválidos",
  "detalles": [{ "campo": "title", "mensaje": "El título debe tener al menos 3 caracteres" }]
}
```

## Códigos de estado

| Código | Cuándo |
|---|---|
| 200 | Lectura, login, edición o eliminación correcta |
| 201 | Usuario o tarea creados |
| 400 | Body o query inválidos (Zod), o JSON mal formado |
| 401 | Falta el token, es inválido o expiró, o las credenciales son incorrectas |
| 403 | Usuario autenticado sin permiso (eliminar sin ser admin, editar una tarea ajena) |
| 404 | Tarea inexistente o ruta inexistente |
| 409 | Email ya registrado |
| 500 | Error interno (sin detalles para el cliente) |

## Demo (3 minutos)

1. `POST /auth/register` y `POST /auth/login`: mostrar el token.
2. `POST /tasks` con el token → 201.
3. La misma petición sin token → 401.
4. `DELETE /tasks/:id` con un usuario normal → 403, y con el admin → 200.

La colección `docs/api-tareas.postman_collection.json` trae estas peticiones listas y guarda los tokens y el id de la tarea en variables automáticamente. Se puede importar en Postman o en EchoAPI.

## Estructura

```
├── server.js                 arranque: .env, conexión y servidor
├── scripts/seed-admin.js     crea o promueve el usuario admin
├── docs/                     colección de Postman / EchoAPI
└── src/
    ├── app.js                configuración de Express y rutas
    ├── config/db.js          conexión a MongoDB
    ├── models/               User, Task (Mongoose)
    ├── schemas/              validaciones con Zod
    ├── controllers/          lógica de auth y tareas
    ├── routes/               rutas de auth y tareas
    ├── middlewares/          auth (JWT), rol, validación, 404 y errores
    └── utils/                HttpError y asyncHandler
```

## Opcionales incluidos

- Filtros por parámetros de consulta y paginación en el listado.
- Relación entre colecciones: cada tarea guarda a su dueño (`owner`) y se devuelve con `populate`.
- Para desplegar en MongoDB Atlas + Render: usar la URI de Atlas en `MONGODB_URI` y configurar las variables de entorno en Render (no en el repo). El comando de inicio es `npm start`.
