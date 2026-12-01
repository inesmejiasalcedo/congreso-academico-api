# API del Congreso Académico Estudiantil

API REST hecha con Node.js, Express y Prisma, con una base de datos PostgreSQL.
Incluye HU-1 (cuenta y acceso) y HU-2 (configuración de la edición). Cada integrante agrega su historia siguiendo la misma estructura.

## Cómo está ordenado el proyecto

```
prisma/
  schema.prisma     Las tablas (modelos) y sus relaciones
  migrations/       Los archivos SQL que crean las tablas en la base
prisma.config.js    Configuración de Prisma (esquema, migraciones y conexión)
src/
  index.js          Prende el servidor: conecta la base y carga datos iniciales
  app.js            Arma Express: CORS, lectura de JSON y rutas
  config/
    prisma.js       Conexión a PostgreSQL con Prisma
  repositories/     Hablan con la base de datos (RepositoryBase.js tiene lo común)
  controllers/      Revisan los datos y responden la petición
  routes/           Unen cada verbo + URL con una función del controlador
  seed/             Datos iniciales (solo se cargan si la base está vacía)
  utils/            Funciones pequeñas de validación
```

## Cómo correrlo en tu computadora

1. Prende la base de datos (Docker o la que uses).
2. Copia `.env.example` como `.env` y pon tu cadena de conexión en `DATABASE_URL`.
3. Instala las dependencias. Esto también genera el cliente de Prisma:

   ```bash
   npm install
   ```

4. Crea las tablas en la base:

   ```bash
   npx prisma migrate dev
   ```

5. Prende el API:

   ```bash
   npm run dev
   ```

6. Abre `http://localhost:3000`. Debe salir `API del Congreso Académico funcionando`.

## Cómo agregar tablas de otra historia

1. Agrega tus modelos al final de `prisma/schema.prisma`.
2. Crea la migración con un nombre que diga qué agregaste:

   ```bash
   npx prisma migrate dev --name hu3-trabajos
   ```

3. Sube a GitHub la carpeta nueva que aparece dentro de `prisma/migrations`.

## Rutas de la HU-2

| Verbo | URL | Para qué sirve |
| --- | --- | --- |
| GET | /api/ediciones/actual | Trae la edición vigente con sus ejes, tipos y criterios |
| PUT | /api/ediciones/:id | Guarda nombre, año, sede y descripción |
| PUT | /api/ediciones/:id/fechas | Guarda las 3 fechas límite (deben ir en orden) |
| PATCH | /api/ediciones/:id/estado | Cierra la recepción (`{ "estado": "revision" }`) |
| GET | /api/ejes?edicionId=1 | Lista los ejes de una edición |
| POST | /api/ejes | Crea un eje (en el body va `edicionId`) |
| PUT | /api/ejes/:id | Edita un eje |
| DELETE | /api/ejes/:id | Elimina un eje (no deja si tiene trabajos) |
| GET, POST | /api/tipos-trabajo | Lista y crea tipos de trabajo |
| PUT, DELETE | /api/tipos-trabajo/:id | Edita y elimina un tipo |
| GET, POST | /api/criterios | Lista y crea criterios |
| PUT, DELETE | /api/criterios/:id | Edita y elimina un criterio |
| GET | /api/formatos | Lista los formatos para el desplegable |

Los ejes, tipos y criterios se identifican con un `id` numérico.

Las respuestas de error siempre llegan como `{ "mensaje": "..." }`, con estos códigos:
400 (datos mal), 404 (no existe) y 409 (no se puede por una regla, por ejemplo un eje con trabajos).

## Rutas de la HU-1

| Verbo | URL | Uso |
| --- | --- | --- |
| POST | `/api/auth/registro` | Registrar un participante e iniciar su sesión |
| POST | `/api/auth/login` | Obtener un token y el perfil de la cuenta |
| POST | `/api/auth/logout` | Revocar la sesión actual |
| POST | `/api/auth/recuperacion` | Solicitar un correo de recuperación |
| POST | `/api/auth/recuperacion/confirmar` | Cambiar la contraseña con el enlace recibido |
| POST | `/api/auth/invitaciones` | Enviar una invitación desde una cuenta del comité |
| POST | `/api/auth/invitaciones/aceptar` | Activar una cuenta del comité con su invitación |
| GET, PATCH | `/api/mi-cuenta` | Leer o editar el perfil propio |
| PATCH | `/api/mi-cuenta/contrasena` | Cambiar la contraseña con la sesión activa |
| GET | `/api/usuarios?rol=revisor` | Listar revisores y participantes con ambos roles para el comité |

Las rutas protegidas reciben `Authorization: Bearer <token>`. El middleware `autenticar` deja disponible `req.auth` con `id`, `correo` y `rol`. La lista de revisores incluye `id`, `nombre`, `correo`, `institucion`, `rol` e `intereses` (IDs numéricos de HU-2).

Para crear el primer miembro del comité, define `HU1_COMITE_EMAIL` y `HU1_COMITE_PASSWORD` antes de iniciar el servicio. Después entra a «Mi cuenta» con esa cuenta para enviar invitaciones. Para autor y revisor, crea cuentas desde el registro de participantes.

### Correo de recuperación e invitaciones

Configura `HU1_WEB_URL` con la dirección que abrirá el destinatario. Usa `http://localhost:5173/` en local o `https://usuario.github.io/nombre-del-repo/#/` en GitHub Pages.

- En Render, configura `RESEND_API_KEY` y `MAIL_FROM` con un remitente autorizado. Resend requiere verificar un dominio para enviar a destinatarios distintos del dueño de la cuenta.
- En local también puedes configurar `SMTP_HOST`, `SMTP_PORT`, `MAIL_FROM` y, si el servidor los requiere, `SMTP_USER` y `SMTP_PASS`. Render gratuito bloquea los puertos SMTP habituales.

La recuperación vence en 30 minutos y la invitación en 48 horas. Cada enlace se usa una vez. Al restablecer la contraseña se revocan las sesiones anteriores.

## Despliegue

### 1. Base de datos PostgreSQL en Render

1. Crea la base PostgreSQL en Render.
2. Copia la cadena de conexión (empieza con `postgresql://`).
3. Guárdala en un archivo `cadena-conexion.txt` para entregarla al profesor. Ese archivo no se sube a GitHub.

### 2. API en Render

1. En render.com elige New, luego Web Service, y escoge este repositorio de GitHub.
2. Build Command: `npm install && npx prisma migrate deploy`
3. Start Command: `npm start`
4. En Environment agrega estas variables:
   - `DATABASE_URL` = la cadena de PostgreSQL en Render
   - `DB_SSL` = `true`
   - `FRONTEND_URL` = la dirección del front desplegado, por ejemplo `https://usuario.github.io`, sin la ruta del final. Puedes poner varias separadas por coma.
5. Cuando termine, Render te da una URL como `https://congreso-api.onrender.com`. Esa va en `VITE_API_URL` del front.

`npx prisma migrate deploy` aplica las migraciones pendientes a PostgreSQL. Configura también las variables de HU-1 para habilitar el comité inicial y los correos.

Para publicar un cambio, haces `git push` a la rama principal y Render vuelve a desplegar solo.
Si algo falla, abre en Render la pestaña Logs. Ahí salen los `console.log` y los errores.

Ojo: en el plan gratis de Render el API se duerme si nadie lo usa, y la primera petición puede tardar casi un minuto. Antes de exponer, abre la URL del API para despertarlo.
