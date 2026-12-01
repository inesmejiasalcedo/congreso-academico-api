// Repositorio de ejes temáticos: hereda lo común de RepositoryBase
// y agrega una consulta para saber cuántos trabajos (HU-3) usan el eje.
import RepositoryBase from './RepositoryBase.js'
import prisma from '../config/prisma.js'

class EjeRepository extends RepositoryBase {
  constructor() {
    super(prisma.ejeTematico)
  }

  // Cuenta los trabajos registrados en la HU-3 que pertenecen a este eje
  async contarTrabajos(ejeId) {
    return await prisma.trabajo.count({ where: { ejeId: Number(ejeId) } })
  }
}

export default new EjeRepository()
