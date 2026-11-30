// Punto de entrada: conecta con la base de datos, crea las tablas y prende el servidor.
import app from './app.js'
import sequelize from './config/database.js'
import './models/index.js'
import cargarDatosHu2 from './seed/hu2Seed.js'

const PORT = process.env.PORT || 3000

async function iniciar() {
  try {
    await sequelize.authenticate()
    console.log('Conectado a PostgreSQL.')

    // Crea las tablas que falten según los modelos (no borra datos)
    await sequelize.sync()

    await cargarDatosHu2()

    app.listen(PORT, () => {
      console.log('API escuchando en el puerto ' + PORT)
    })
  } catch (error) {
    console.error('No se pudo iniciar el API:', error.message)
    process.exit(1)
  }
}

iniciar()
