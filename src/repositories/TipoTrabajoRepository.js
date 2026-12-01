// Repositorio de tipos de trabajo: hereda lo común de RepositoryBase
// y agrega una consulta para saber cuántos trabajos (HU-3) usan el tipo.
import RepositoryBase from './RepositoryBase.js'
import prisma from '../config/prisma.js'

class TipoTrabajoRepository extends RepositoryBase {
  constructor() {
    super(prisma.tipoTrabajo)
  }

  // Cuenta los trabajos registrados en la HU-3 que usan este tipo
  async contarTrabajos(tipoId) {
    return await prisma.trabajo.count({ where: { tipoId: Number(tipoId) } })
  }
}

export default new TipoTrabajoRepository()
