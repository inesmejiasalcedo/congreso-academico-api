// Datos iniciales de la HU-2. Solo se cargan si la base está vacía,
// así no se borran los cambios cada vez que el API se reinicia.
import prisma from '../config/prisma.js'

export default async function cargarDatosHu2() {
  if ((await prisma.formato.count()) === 0) {
    await prisma.formato.createMany({
      data: [
        { nombre: 'PDF' },
        { nombre: 'PDF · plantilla IEEE' },
        { nombre: 'PDF · orientación vertical' },
      ],
    })
  }

  if ((await prisma.edicion.count()) > 0) return

  // Se crea la edición y, en la misma instrucción, sus ejes, tipos y criterios.
  // Prisma les pone solo el edicionId gracias a la relación del esquema.
  await prisma.edicion.create({
    data: {
      nombre: 'VIII Congreso Académico Estudiantil',
      anio: 2026,
      sede: 'Auditorio Central, Universidad de Lima, Santiago de Surco',
      descripcion:
        'Encuentro anual de investigación estudiantil. Se reciben artículos completos, resúmenes extendidos, pósteres y casos de estudio en seis ejes temáticos.',
      estado: 'abierta',
      recepcionFecha: '2026-09-30', recepcionHora: '23:59',
      revisionFecha: '2026-10-20', revisionHora: '18:00',
      publicacionFecha: '2026-10-28', publicacionHora: '12:00',

      ejes: {
        createMany: {
          data: [
            { nombre: 'Inteligencia artificial y datos', descripcion: 'Aprendizaje automático y ciencia de datos aplicada.', responsable: 'Dra. Ana Salazar', trabajos: 4 },
            { nombre: 'Ingeniería de software', descripcion: 'Arquitectura, calidad y procesos de desarrollo.', responsable: 'Mg. Luis Ramírez', trabajos: 3 },
            { nombre: 'Sostenibilidad y ciudad', descripcion: 'Movilidad, gestión del agua y ciudades resilientes.', responsable: 'Mg. Carmen Effio', trabajos: 3 },
            { nombre: 'Innovación y emprendimiento', descripcion: 'Modelos de negocio y transferencia tecnológica.', responsable: 'Ing. Jorge Palomino', trabajos: 2 },
            { nombre: 'Salud y sociedad', descripcion: 'Salud pública y bienestar estudiantil.', responsable: 'Dra. Milagros Yupanqui', trabajos: 1 },
            { nombre: 'Economía y mercados', descripcion: 'Mercados financieros, comercio y desarrollo.', responsable: 'Mg. Renzo Bustamante', trabajos: 1 },
          ],
        },
      },

      tipos: {
        createMany: {
          data: [
            { nombre: 'Artículo completo', extension: '8 000 palabras', formato: 'PDF · plantilla IEEE', coautores: true, maxCoautores: 4 },
            { nombre: 'Resumen extendido', extension: '2 500 palabras', formato: 'PDF', coautores: true, maxCoautores: 3 },
            { nombre: 'Póster', extension: '1 lámina A1', formato: 'PDF · orientación vertical', coautores: true, maxCoautores: 5 },
            { nombre: 'Caso de estudio', extension: '5 000 palabras', formato: 'PDF', coautores: false, maxCoautores: 0 },
          ],
        },
      },

      criterios: {
        createMany: {
          data: [
            { nombre: 'Originalidad', descripcion: 'Aporte novedoso frente a la literatura consultada.', peso: 25 },
            { nombre: 'Rigor metodológico', descripcion: 'Coherencia del diseño, los datos y el análisis.', peso: 30 },
            { nombre: 'Claridad de la exposición', descripcion: 'Redacción, estructura y calidad de las figuras.', peso: 20 },
            { nombre: 'Relevancia y aporte', descripcion: 'Pertinencia para el eje temático y utilidad práctica.', peso: 20 },
          ],
        },
      },
    },
  })

  console.log('Datos iniciales de la HU-2 cargados.')
}
