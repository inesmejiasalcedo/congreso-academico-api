
import RepositoryBase from './RepositoryBase.js'
import prisma from '../config/prisma.js'

// Información que necesita mostrar HU-3.
const relaciones = {
  coautores: true,
  autor: {
    select: {
      id: true,
      nombres: true,
      apellidos: true,
      correo: true,
      institucion: true,
    },
  },
  eje: true,
  tipo: true,
}

class TrabajoRepository extends RepositoryBase {
  constructor() {
    super(prisma.trabajo)
  }

  // Trabajos creados por el usuario o donde figura como coautor.
  async misTrabajos(usuarioId, correo) {
    return await prisma.trabajo.findMany({
      where: {
        OR: [
          { autorId: usuarioId },
          {
            coautores: {
              some: {
                correo: {
                  equals: correo,
                  mode: 'insensitive',
                },
              },
            },
          },
        ],
      },
      include: relaciones,
      orderBy: { id: 'desc' },
    })
  }

  // Obtener un trabajo con todos sus detalles.
  async buscarDetalle(id) {
    const numero = Number(id)

    if (!Number.isInteger(numero) || numero <= 0) {
      return null
    }

    return await prisma.trabajo.findUnique({
      where: { id: numero },
      include: relaciones,
    })
  }
}

export default new TrabajoRepository()
