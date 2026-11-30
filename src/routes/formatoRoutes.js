// Rutas de formatos (HU-2): solo consulta
import { Router } from 'express'
import * as formatoController from '../controllers/formatoController.js'

const router = Router()

router.get('/', formatoController.listar)

export default router
