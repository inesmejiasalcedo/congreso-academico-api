-- CreateTable
CREATE TABLE "trabajos" (
    "id" SERIAL NOT NULL,
    "codigo" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "resumen" TEXT NOT NULL,
    "palabrasClave" TEXT NOT NULL,
    "enlaceDocumento" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'borrador',
    "autorId" INTEGER NOT NULL,
    "edicionId" INTEGER NOT NULL,
    "ejeId" INTEGER NOT NULL,
    "tipoId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "trabajos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "coautores" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "correo" TEXT NOT NULL,
    "institucion" TEXT NOT NULL,
    "trabajoId" INTEGER NOT NULL,

    CONSTRAINT "coautores_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "trabajos_codigo_key" ON "trabajos"("codigo");

-- AddForeignKey
ALTER TABLE "trabajos" ADD CONSTRAINT "trabajos_autorId_fkey" FOREIGN KEY ("autorId") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trabajos" ADD CONSTRAINT "trabajos_edicionId_fkey" FOREIGN KEY ("edicionId") REFERENCES "ediciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trabajos" ADD CONSTRAINT "trabajos_ejeId_fkey" FOREIGN KEY ("ejeId") REFERENCES "ejes_tematicos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trabajos" ADD CONSTRAINT "trabajos_tipoId_fkey" FOREIGN KEY ("tipoId") REFERENCES "tipos_trabajo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "coautores" ADD CONSTRAINT "coautores_trabajoId_fkey" FOREIGN KEY ("trabajoId") REFERENCES "trabajos"("id") ON DELETE CASCADE ON UPDATE CASCADE;
