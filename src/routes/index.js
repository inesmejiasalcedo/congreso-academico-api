// Junta las rutas de todas las historias de usuario bajo /api.
// Cada integrante agrega aquí las rutas de su HU.
import { Router } from 'express'
import edicionRoutes from './edicionRoutes.js'
import ejeRoutes from './ejeRoutes.js'
import tipoTrabajoRoutes from './tipoTrabajoRoutes.js'
import criterioRoutes from './criterioRoutes.js'
import formatoRoutes from './formatoRoutes.js'
import cuentaRoutes from './cuentaRoutes.js'
import trabajoRoutes from './trabajoRoutes.js'
import revisionRoutes from './revisionRoutes.js'

const router = Router()

// HU-2: Configuración de la edición
router.use('/ediciones', edicionRoutes)
router.use('/ejes', ejeRoutes)
router.use('/tipos-trabajo', tipoTrabajoRoutes)
router.use('/criterios', criterioRoutes)
router.use('/formatos', formatoRoutes)

// HU-1: Cuenta y acceso
router.use(cuentaRoutes)
// HU-3: Envío de trabajos
router.use('/trabajos', trabajoRoutes)
// HU-4: Asignación de revisiones
router.use('/revisiones', revisionRoutes)
// HU-5: agregar aquí sus rutas

export default router
