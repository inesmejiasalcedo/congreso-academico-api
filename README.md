# API del Congreso Académico Estudiantil

API REST hecha con Node.js, Express y Sequelize, con una base de datos PostgreSQL.
Por ahora tiene la parte de la HU-2 (configuración de la edición). Cada integrante agrega su historia siguiendo la misma estructura.

## Cómo está ordenado el proyecto

```
src/
  index.js          Prende el servidor: conecta la base, crea las tablas y carga datos iniciales
  app.js            Arma Express: CORS, lectura de JSON y rutas
  config/
    database.js     Conexión a PostgreSQL con Sequelize
  models/           Una tabla por archivo. index.js define las relaciones
  repositories/     Hablan con la base de datos (RepositoryBase.js tiene lo común)
  controllers/      Revisan los datos y responden la petición
  routes/           Unen cada verbo + URL con una función del controlador
  seed/             Datos iniciales (solo se cargan si la base está vacía)
  utils/            Funciones pequeñas de validación
```

## Cómo correrlo en tu computadora

1. Instala las dependencias (solo la primera vez):

   ```bash
   npm install
   ```

2. Copia `.env.example` como `.env` y pon tu cadena de conexión real en `DATABASE_URL`.
3. Prende el API:

   ```bash
   npm run dev
   ```

4. Abre `http://localhost:3000`. Debe salir `API del Congreso Académico funcionando`.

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

Respuestas de error: siempre llegan como `{ "mensaje": "..." }` con estos códigos:
400 (datos mal), 404 (no existe), 409 (no se puede por una regla, por ejemplo eje con trabajos).

## Despliegue

### 1. Base de datos en Neon

1. Entra a neon.tech y crea un proyecto.
2. Copia la cadena de conexión (empieza con `postgresql://`).
3. Guárdala en un archivo `cadena-conexion.txt` para entregarla al profesor. Ese archivo no se sube a GitHub.

### 2. API en Render

1. En render.com: New, luego Web Service, y elige este repositorio de GitHub.
2. Build Command: `npm install`
3. Start Command: `npm start`
4. En Environment agrega estas variables:
   - `DATABASE_URL` = la cadena de Neon
   - `DB_SSL` = `true`
   - `FRONTEND_URL` = la dirección del front desplegado, por ejemplo `https://usuario.github.io` (sin la parte final de la ruta). Puedes poner varias separadas por coma, por ejemplo la del front desplegado y `http://localhost:5173`.
5. Cuando termine, Render te da una URL como `https://congreso-api.onrender.com`. Esa va en `VITE_API_URL` del front.

Para publicar un cambio: haces `git push` a la rama principal y Render vuelve a desplegar solo.
Si algo falla: en Render abre la pestaña Logs. Ahí salen los `console.log` y los errores.

Ojo: en el plan gratis de Render, el API se duerme si nadie lo usa. La primera petición puede tardar casi un minuto. Antes de exponer, abre la URL del API para despertarlo.
