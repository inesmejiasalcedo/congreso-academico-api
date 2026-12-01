import nodemailer from 'nodemailer'

let transporte

export function correoConfigurado() {
  const smtp = process.env.SMTP_HOST && (!process.env.SMTP_USER || process.env.SMTP_PASS)
  return Boolean(process.env.HU1_WEB_URL && process.env.MAIL_FROM && (process.env.RESEND_API_KEY || smtp))
}

function urlCuenta(path, parametro, token) {
  const base = new URL(process.env.HU1_WEB_URL)
  const consulta = new URLSearchParams({ [parametro]: token })
  if (base.hash === '#/') {
    base.hash = `${path}?${consulta}`
    return base.href
  }
  return new URL(`${path}?${consulta}`, base).href
}

export async function enviarEnlaceCuenta({ correo, tipo, token }) {
  const recuperacion = tipo === 'recuperacion'
  const enlace = recuperacion
    ? urlCuenta('/recuperar-contrasena', 'token', token)
    : urlCuenta('/registro-comite', 'invitacion', token)
  const mensaje = {
    from: process.env.MAIL_FROM,
    to: correo,
    subject: recuperacion ? 'Recuperar contraseña del congreso' : 'Invitación al comité del congreso',
    text: recuperacion
      ? `Abra este enlace para crear una nueva contraseña (vence en 30 minutos):\n\n${enlace}\n\nSi no lo solicitó, puede ignorar este mensaje.`
      : `Abra este enlace para activar su cuenta del comité (vence en 48 horas):\n\n${enlace}`,
  }

  if (process.env.RESEND_API_KEY) {
    const respuesta = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(mensaje),
      signal: AbortSignal.timeout(12000),
    })
    if (!respuesta.ok) throw new Error(`Resend devolvió HTTP ${respuesta.status}.`)
    return
  }

  transporte ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    requireTLS: process.env.SMTP_SECURE !== 'true' && process.env.SMTP_REQUIRE_TLS !== 'false',
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 15000,
  })
  await transporte.sendMail(mensaje)
}
