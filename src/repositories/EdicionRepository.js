// Repositorio de ediciones: usa los métodos de RepositoryBase
// y agrega uno propio para traer la edición vigente con todo lo configurado.
import RepositoryBase from './RepositoryBase.js'
import prisma from '../config/prisma.js'

class EdicionRepository extends RepositoryBase {
  constructor() {
    super(prisma.edicion)
  }

  // La edición vigente es la más reciente (la de id más alto).
  // "include" trae también sus ejes, tipos y criterios gracias a las relaciones del esquema.
  async findActual() {
    return await prisma.edicion.findFirst({
      orderBy: { id: 'desc' },
      include: {
        ejes: { orderBy: { id: 'asc' } },
        tipos: { orderBy: { id: 'asc' } },
        criterios: { orderBy: { id: 'asc' } },
      },
    })
  }
}

export default new EdicionRepository()
