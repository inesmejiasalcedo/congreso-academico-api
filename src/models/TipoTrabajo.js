// Tabla "tipos_trabajo": cada tipo de trabajo pertenece a una edición.
import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const TipoTrabajo = sequelize.define('TipoTrabajo', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING, allowNull: false },
  extension: { type: DataTypes.STRING, allowNull: false }, // ej.: "8 000 palabras"
  formato: { type: DataTypes.STRING, allowNull: false },   // ej.: "PDF · plantilla IEEE"
  coautores: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  maxCoautores: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
}, {
  tableName: 'tipos_trabajo',
})

export default TipoTrabajo
