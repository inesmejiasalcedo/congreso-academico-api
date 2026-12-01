CREATE TYPE "TipoEnlaceCuenta" AS ENUM ('recuperacion', 'invitacion');

CREATE TABLE "sesiones_usuario" (
    "id" SERIAL NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiraAt" TIMESTAMP(3) NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    CONSTRAINT "sesiones_usuario_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "enlaces_cuenta" (
    "id" SERIAL NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "correo" TEXT NOT NULL,
    "tipo" "TipoEnlaceCuenta" NOT NULL,
    "expiraAt" TIMESTAMP(3) NOT NULL,
    "usuarioId" INTEGER,
    CONSTRAINT "enlaces_cuenta_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "sesiones_usuario_tokenHash_key" ON "sesiones_usuario"("tokenHash");
CREATE INDEX "sesiones_usuario_usuarioId_idx" ON "sesiones_usuario"("usuarioId");
CREATE UNIQUE INDEX "enlaces_cuenta_tokenHash_key" ON "enlaces_cuenta"("tokenHash");
CREATE INDEX "enlaces_cuenta_usuarioId_idx" ON "enlaces_cuenta"("usuarioId");

ALTER TABLE "sesiones_usuario" ADD CONSTRAINT "sesiones_usuario_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "enlaces_cuenta" ADD CONSTRAINT "enlaces_cuenta_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
