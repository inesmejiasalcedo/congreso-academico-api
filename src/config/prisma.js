// Conexión a PostgreSQL usando Prisma.
// Todo el API usa este mismo objeto "prisma" para leer y guardar datos.
import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

const usaSSL = process.env.DB_SSL === 'true'

// El adaptador le dice a Prisma cómo conectarse a PostgreSQL.
// Neon y Render piden conexión segura (SSL) cuando la base está en la nube.
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
  ssl: usaSSL ? { rejectUnauthorized: false } : false,
})

const prisma = new PrismaClient({ adapter })

export default prisma
