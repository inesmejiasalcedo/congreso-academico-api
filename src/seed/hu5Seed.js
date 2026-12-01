import prisma from '../config/prisma.js'
import { hashContrasena } from '../utils/credenciales.js'

export default async function cargarDatosHu5() {
  if ((await prisma.trabajo.count()) > 0) return

  const edicion = await prisma.edicion.findFirst({
    include: { ejes: true, tipos: true, criterios: true },
  })
  if (!edicion || edicion.ejes.length === 0 || edicion.tipos.length === 0) return

  const passHash = await hashContrasena('Revisor2026!')

  const autor = await prisma.usuario.upsert({
    where: { correo: 'autor.prueba@ulima.edu.pe' },
    update: {},
    create: {
      nombres: 'Rosa',
      apellidos: 'Quispe Ttito',
      correo: 'autor.prueba@ulima.edu.pe',
      institucion: 'Universidad de Lima',
      rol: 'autor',
      contrasenaHash: passHash,
    },
  })

  const revisor1 = await prisma.usuario.upsert({
    where: { correo: 'revisor@ulima.edu.pe' },
    update: {},
    create: {
      nombres: 'Luis',
      apellidos: 'Ramírez Cárdenas',
      correo: 'revisor@ulima.edu.pe',
      institucion: 'Universidad de Lima',
      rol: 'revisor',
      contrasenaHash: passHash,
    },
  })

  const revisor2 = await prisma.usuario.upsert({
    where: { correo: 'oscar.nakamura@pucp.edu.pe' },
    update: {},
    create: {
      nombres: 'Óscar',
      apellidos: 'Nakamura Trigoso',
      correo: 'oscar.nakamura@pucp.edu.pe',
      institucion: 'Pontificia Universidad Católica',
      rol: 'revisor',
      contrasenaHash: passHash,
    },
  })

  const ejeIA = edicion.ejes[0]
  const ejeSW = edicion.ejes[1] ?? edicion.ejes[0]
  const tipoArt = edicion.tipos[0]

  const t1 = await prisma.trabajo.create({
    data: {
      codigo: 'TRB-2026-042',
      titulo: 'Predicción de deserción universitaria mediante aprendizaje supervisado',
      resumen: 'Se evalúan tres modelos supervisados para anticipar el abandono de estudios en una universidad privada de Lima, usando registros académicos de cinco cohortes.',
      palabrasClave: 'deserción universitaria, aprendizaje supervisado, retención estudiantil',
      enlaceDocumento: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      estado: 'en_revision',
      edicionId: edicion.id,
      ejeId: ejeIA.id,
      tipoId: tipoArt.id,
      autorId: autor.id,
      coautores: {
        create: [
          { nombre: 'Carlos Mendoza Vega', correo: 'cmendoza@ulima.edu.pe', institucion: 'Universidad de Lima' },
          { nombre: 'Lucía Paredes Soto', correo: 'lparedes@ulima.edu.pe', institucion: 'Universidad de Lima' },
        ],
      },
    },
  })

  const t2 = await prisma.trabajo.create({
    data: {
      codigo: 'TRB-2026-031',
      titulo: 'Refactorización guiada por métricas de deuda técnica',
      resumen: 'Estudio empírico sobre el impacto de métricas estáticas en la reducción de defectos en repositorios académicos.',
      palabrasClave: 'deuda técnica, refactorización, calidad de software',
      enlaceDocumento: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      estado: 'en_revision',
      edicionId: edicion.id,
      ejeId: ejeSW.id,
      tipoId: tipoArt.id,
      autorId: autor.id,
    },
  })

  await prisma.revision.create({
    data: {
      trabajoId: t1.id,
      revisorId: revisor1.id,
      fechaLimite: '2026-12-20',
      estado: 'pendiente',
    },
  })

  const revR2 = await prisma.revision.create({
    data: {
      trabajoId: t1.id,
      revisorId: revisor2.id,
      fechaLimite: '2026-12-15',
      estado: 'entregada',
    },
  })

  await prisma.evaluacion.create({
    data: {
      revisionId: revR2.id,
      estado: 'entregada',
      recomendacion: 'Aceptar',
      comentarioAutor: 'Trabajo bien fundamentado; conviene ampliar la discusión de resultados por cohorte.',
      observacionComite: 'Listo para presentación oral.',
      promedioPonderado: 17.5,
      enviadaAt: new Date(),
      detalles: {
        create: edicion.criterios.map((c, idx) => ({
          criterioId: c.id,
          puntaje: idx % 2 === 0 ? 18 : 17,
          comentario: 'Criterio cumplido satisfactoriamente.',
        })),
      },
    },
  })

  const revEntregada = await prisma.revision.create({
    data: {
      trabajoId: t2.id,
      revisorId: revisor1.id,
      fechaLimite: '2026-12-10',
      estado: 'entregada',
    },
  })

  await prisma.evaluacion.create({
    data: {
      revisionId: revEntregada.id,
      estado: 'entregada',
      recomendacion: 'Aceptar con observaciones',
      comentarioAutor: 'El trabajo es sólido en su exposición. Recomiendo justificar la selección de repositorios.',
      observacionComite: 'Aceptable tras ajustes menores.',
      promedioPonderado: 16.4,
      enviadaAt: new Date(),
      detalles: {
        create: edicion.criterios.map((c) => ({
          criterioId: c.id,
          puntaje: 16,
          comentario: 'Buen desarrollo metodológico.',
        })),
      },
    },
  })

  console.log('Datos iniciales de la HU-5 cargados.')
}