-- CreateTable
CREATE TABLE "evaluaciones" (
    "id" SERIAL NOT NULL,
    "estado" VARCHAR(20) NOT NULL DEFAULT 'borrador',
    "recomendacion" VARCHAR(40),
    "comentarioAutor" TEXT NOT NULL DEFAULT '',
    "observacionComite" TEXT NOT NULL DEFAULT '',
    "promedioPonderado" DOUBLE PRECISION,
    "enviadaAt" TIMESTAMP(3),
    "revisionId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "evaluaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "detalles_evaluacion" (
    "id" SERIAL NOT NULL,
    "puntaje" DOUBLE PRECISION NOT NULL,
    "comentario" TEXT NOT NULL DEFAULT '',
    "evaluacionId" INTEGER NOT NULL,
    "criterioId" INTEGER NOT NULL,

    CONSTRAINT "detalles_evaluacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dictamenes" (
    "id" SERIAL NOT NULL,
    "decision" VARCHAR(20) NOT NULL,
    "retroalimentacion" TEXT NOT NULL,
    "publicado" BOOLEAN NOT NULL DEFAULT false,
    "publicadoAt" TIMESTAMP(3),
    "trabajoId" INTEGER NOT NULL,
    "comiteId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dictamenes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "evaluaciones_revisionId_key" ON "evaluaciones"("revisionId");

-- CreateIndex
CREATE UNIQUE INDEX "detalles_evaluacion_evaluacionId_criterioId_key" ON "detalles_evaluacion"("evaluacionId", "criterioId");

-- CreateIndex
CREATE UNIQUE INDEX "dictamenes_trabajoId_key" ON "dictamenes"("trabajoId");

-- AddForeignKey
ALTER TABLE "evaluaciones" ADD CONSTRAINT "evaluaciones_revisionId_fkey" FOREIGN KEY ("revisionId") REFERENCES "revisiones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detalles_evaluacion" ADD CONSTRAINT "detalles_evaluacion_evaluacionId_fkey" FOREIGN KEY ("evaluacionId") REFERENCES "evaluaciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "detalles_evaluacion" ADD CONSTRAINT "detalles_evaluacion_criterioId_fkey" FOREIGN KEY ("criterioId") REFERENCES "criterios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dictamenes" ADD CONSTRAINT "dictamenes_trabajoId_fkey" FOREIGN KEY ("trabajoId") REFERENCES "trabajos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dictamenes" ADD CONSTRAINT "dictamenes_comiteId_fkey" FOREIGN KEY ("comiteId") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
