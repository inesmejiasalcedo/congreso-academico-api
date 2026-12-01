// Repositorio de revisiones (asignaciones). Hereda lo común de RepositoryBase
// y agrega las consultas propias de la HU-4 con la info del trabajo y del revisor.
import RepositoryBase from './RepositoryBase.js'
import prisma from '../config/prisma.js'

// Datos del revisor que la pantalla necesita mostrar.
const revisorSelect = {
  select: { id: true, nombres: true, apellidos: true, correo: true, institucion: true, rol: true },
}

class RevisionRepository extends RepositoryBase {
  constructor() {
    super(prisma.revision)
  }

  // Todas las revisiones de un trabajo (para contar y validar el máximo).
  async deTrabajo(trabajoId) {
    return await prisma.revision.findMany({ where: { trabajoId: Number(trabajoId) } })
  }

  // Revisiones con el trabajo y el revisor incluidos (vista de Seguimiento).
  async conDetalle() {
    return await prisma.revision.findMany({
      include: {
        revisor: revisorSelect,
        trabajo: { select: { id: true, codigo: true, titulo: true, estado: true, autorId: true } },
      },
      orderBy: { id: 'asc' },
    })
  }
}

export default new RevisionRepository()
