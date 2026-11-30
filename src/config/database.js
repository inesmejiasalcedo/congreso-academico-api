// Conexión a la base de datos PostgreSQL usando Sequelize.
// La cadena de conexión viene del archivo .env (en Render, de las variables de entorno).
import 'dotenv/config'
import { Sequelize } from 'sequelize'

const usaSSL = process.env.DB_SSL === 'true'

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: false,
  // Neon y Render piden conexión segura (SSL) cuando la base está en la nube
  dialectOptions: usaSSL ? { ssl: { require: true, rejectUnauthorized: false } } : {},
})

export default sequelize
