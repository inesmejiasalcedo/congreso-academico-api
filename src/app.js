// Arma la aplicación Express: permisos CORS, lectura de JSON y rutas.
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import rutas from './routes/index.js'

const app = express()
if (process.env.RENDER === 'true') app.set('trust proxy', 1)

// CORS: solo las direcciones del front que pongamos en FRONTEND_URL pueden llamar al API
const permitidos = (process.env.FRONTEND_URL ?? 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim())
app.use(cors({ origin: permitidos }))

// Permite leer el body de las peticiones en formato JSON
app.use(express.json())

// Ruta de prueba para saber si el API está vivo
app.get('/', (req, res) => {
  res.json({ mensaje: 'API del Congreso Académico funcionando' })
})

app.use('/api', rutas)

// Si la ruta no existe
app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada.' })
})

// Si algo falla dentro de un controlador, Express 5 llega aquí solo
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ mensaje: 'Ocurrió un error en el servidor.' })
})

export default app
