-- CreateTable
CREATE TABLE "revisiones" (
    "id" SERIAL NOT NULL,
    "estado" VARCHAR(20) NOT NULL DEFAULT 'pendiente',
    "fechaLimite" VARCHAR(10) NOT NULL,
    "motivo" TEXT NOT NULL DEFAULT '',
    "trabajoId" INTEGER NOT NULL,
    "revisorId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "revisiones_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "revisiones" ADD CONSTRAINT "revisiones_trabajoId_fkey" FOREIGN KEY ("trabajoId") REFERENCES "trabajos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "revisiones" ADD CONSTRAINT "revisiones_revisorId_fkey" FOREIGN KEY ("revisorId") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
