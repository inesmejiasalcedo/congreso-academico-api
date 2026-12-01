// Punto de entrada: conecta con la base de datos, carga datos iniciales y prende el servidor.
// Las tablas NO se crean aquí: las crean las migraciones de Prisma (npx prisma migrate dev).
import app from './app.js'
import prisma from './config/prisma.js'
import cargarDatosHu2 from './seed/hu2Seed.js'
import crearComiteInicial from './seed/hu1Comite.js'
import cargarDatosHu5 from './seed/hu5Seed.js'

const PORT = process.env.PORT || 3000

async function iniciar() {
  try {
    await prisma.$connect()
    console.log('Conectado a PostgreSQL.')

    await crearComiteInicial()
    await cargarDatosHu2()
    await cargarDatosHu5()

    app.listen(PORT, () => {
      console.log('API escuchando en el puerto ' + PORT)
    })
  } catch (error) {
    console.error('No se pudo iniciar el API:', error.message)
    process.exit(1)
  }
}

iniciar()
