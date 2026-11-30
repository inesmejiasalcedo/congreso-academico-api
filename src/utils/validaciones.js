// Funciones pequeñas para revisar los datos que llegan al API.
// El front también valida, pero el API debe revisar igual: alguien podría
// llamar al API sin pasar por la pantalla (por ejemplo, desde Postman).

export function textoVacio(valor) {
  return typeof valor !== 'string' || valor.trim() === ''
}

export function horaValida(hora) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(hora ?? '')
}

export function fechaValida(fecha) {
  return /^\d{4}-\d{2}-\d{2}$/.test(fecha ?? '')
}

// Devuelve true si ya existe otro registro con el mismo nombre (sin importar mayúsculas)
export function nombreRepetido(lista, nombre, idActual = null) {
  const buscado = nombre.trim().toLowerCase()
  return lista.some((item) => item.id !== Number(idActual) && item.nombre.toLowerCase() === buscado)
}

// Saca el número de un texto como "8 000 palabras" -> 8000
export function numeroDe(texto) {
  const digitos = String(texto ?? '').replace(/\s/g, '').match(/\d+/)
  return digitos ? Number(digitos[0]) : 0
}
