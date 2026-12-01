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

  // Cuenta los datos reales de la edición: trabajos (HU-3) y revisores (HU-1).
  // "Recibidos" son todos los trabajos que ya se enviaron (no borradores ni retirados).
  async contarActividad(edicionId) {
    const id = Number(edicionId)
    const [recibidos, borradores, enviados, revisores, porEje] = await Promise.all([
      prisma.trabajo.count({ where: { edicionId: id, estado: { notIn: ['borrador', 'retirado'] } } }),
      prisma.trabajo.count({ where: { edicionId: id, estado: 'borrador' } }),
      prisma.trabajo.count({ where: { edicionId: id, estado: 'enviado' } }),
      prisma.usuario.count({ where: { rol: { in: ['revisor', 'ambos'] } } }),
      prisma.trabajo.groupBy({
        by: ['ejeId'],
        where: { edicionId: id, estado: { notIn: ['borrador', 'retirado'] } },
        _count: { _all: true },
      }),
    ])

    // Convierte la lista agrupada en un objeto { idDelEje: cantidad }
    const trabajosPorEje = {}
    for (const fila of porEje) trabajosPorEje[fila.ejeId] = fila._count._all

    return { trabajosRecibidos: recibidos, borradores, enviados, revisores, trabajosPorEje }
  }
}

export default new EdicionRepository()
