// Tabla "ediciones": los datos generales de cada edición del congreso
// y su cronograma (las 3 fechas límite).
import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Edicion = sequelize.define('Edicion', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING, allowNull: false },
  anio: { type: DataTypes.INTEGER, allowNull: false },
  sede: { type: DataTypes.STRING, allowNull: false },
  descripcion: { type: DataTypes.STRING(400), allowNull: false, defaultValue: '' },
  // "abierta" = recepción de trabajos abierta, "revision" = en revisión
  estado: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'abierta' },

  // Cronograma: fecha (AAAA-MM-DD) y hora (HH:MM) de cada etapa
  recepcionFecha: { type: DataTypes.DATEONLY },
  recepcionHora: { type: DataTypes.STRING(5) },
  revisionFecha: { type: DataTypes.DATEONLY },
  revisionHora: { type: DataTypes.STRING(5) },
  publicacionFecha: { type: DataTypes.DATEONLY },
  publicacionHora: { type: DataTypes.STRING(5) },
}, {
  tableName: 'ediciones',
})

export default Edicion
