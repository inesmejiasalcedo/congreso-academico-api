// HU-5: consultas de la bandeja del revisor, evaluaciones y dictamen.
import prisma from '../config/prisma.js'

class EvaluacionRepository {
  async listarAsignacionesPorRevisor(revisorId) {
    return prisma.revision.findMany({
      where: { revisorId },
      include: {
        trabajo: {
          include: {
            eje: true,
            tipo: true,
            edicion: {
              include: {
                criterios: { orderBy: { id: 'asc' } },
              },
            },
          },
        },
        evaluacion: {
          include: {
            detalles: true,
          },
        },
      },
      orderBy: { fechaLimite: 'asc' },
    })
  }

  async obtenerAsignacionDetalle(revisionId) {
    return prisma.revision.findUnique({
      where: { id: Number(revisionId) },
      include: {
        trabajo: {
          include: {
            eje: true,
            tipo: true,
            edicion: {
              include: {
                criterios: { orderBy: { id: 'asc' } },
              },
            },
          },
        },
        evaluacion: {
          include: {
            detalles: {
              include: { criterio: true },
            },
          },
        },
      },
    })
  }

  async guardarEvaluacion({ revisionId, estado, recomendacion, comentarioAutor, observacionComite, promedioPonderado, detalles }) {
    return prisma.$transaction(async (tx) => {
      const existente = await tx.evaluacion.findUnique({
        where: { revisionId },
      })

      let evaluacion
      if (existente) {
        await tx.detalleEvaluacion.deleteMany({ where: { evaluacionId: existente.id } })
        evaluacion = await tx.evaluacion.update({
          where: { id: existente.id },
          data: {
            estado,
            recomendacion: recomendacion || null,
            comentarioAutor: comentarioAutor ?? '',
            observacionComite: observacionComite ?? '',
            promedioPonderado,
            enviadaAt: estado === 'entregada' ? new Date() : null,
            detalles: {
              create: detalles.map((d) => ({
                criterioId: Number(d.criterioId),
                puntaje: Number(d.puntaje),
                comentario: (d.comentario ?? '').trim(),
              })),
            },
          },
          include: { detalles: true },
        })
      } else {
        evaluacion = await tx.evaluacion.create({
          data: {
            revisionId,
            estado,
            recomendacion: recomendacion || null,
            comentarioAutor: comentarioAutor ?? '',
            observacionComite: observacionComite ?? '',
            promedioPonderado,
            enviadaAt: estado === 'entregada' ? new Date() : null,
            detalles: {
              create: detalles.map((d) => ({
                criterioId: Number(d.criterioId),
                puntaje: Number(d.puntaje),
                comentario: (d.comentario ?? '').trim(),
              })),
            },
          },
          include: { detalles: true },
        })
      }

      if (estado === 'entregada') {
        await tx.revision.update({
          where: { id: revisionId },
          data: { estado: 'entregada' },
        })
      }

      return evaluacion
    })
  }

  async obtenerConsolidadoTrabajo(identificador) {
    const esNumero = /^\d+$/.test(String(identificador))
    const where = esNumero ? { id: Number(identificador) } : { codigo: String(identificador) }

    return prisma.trabajo.findUnique({
      where,
      include: {
        eje: true,
        tipo: true,
        coautores: true,
        autor: { select: { nombres: true, apellidos: true, institucion: true } },
        edicion: {
          include: {
            criterios: { orderBy: { id: 'asc' } },
          },
        },
        revisiones: {
          include: {
            revisor: { select: { id: true, nombres: true, apellidos: true } },
            evaluacion: {
              include: {
                detalles: { include: { criterio: true } },
              },
            },
          },
          orderBy: { id: 'asc' },
        },
        dictamen: true,
      },
    })
  }

  async registrarDictamen({ trabajoId, comiteId, decision, retroalimentacion, publicar }) {
    const estadoNormalizado = decision.toLowerCase() // "aceptado" | "rechazado"

    return prisma.$transaction(async (tx) => {
      const dictamen = await tx.dictamen.upsert({
        where: { trabajoId },
        update: {
          decision: estadoNormalizado,
          retroalimentacion,
          publicado: Boolean(publicar),
          publicadoAt: publicar ? new Date() : null,
          comiteId,
        },
        create: {
          trabajoId,
          comiteId,
          decision: estadoNormalizado,
          retroalimentacion,
          publicado: Boolean(publicar),
          publicadoAt: publicar ? new Date() : null,
        },
      })

      if (publicar) {
        await tx.trabajo.update({
          where: { id: trabajoId },
          data: { estado: estadoNormalizado },
        })
      }

      return dictamen
    })
  }
}

export default new EvaluacionRepository()