// Configuración de Prisma: dónde está el esquema, dónde se guardan las migraciones
// y cuál es la base de datos (sale del archivo .env).
import 'dotenv/config'
import { defineConfig } from 'prisma/config'

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
})
