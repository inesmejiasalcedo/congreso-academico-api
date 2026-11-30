// Tabla "criterios": criterios de evaluación de una edición. Los pesos deben sumar 100.
import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Criterio = sequelize.define('Criterio', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING, allowNull: false },
  descripcion: { type: DataTypes.STRING, allowNull: false, defaultValue: '' },
  peso: { type: DataTypes.INTEGER, allowNull: false },
}, {
  tableName: 'criterios',
})

export default Criterio
