-- CreateTable
CREATE TABLE "ediciones" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "anio" INTEGER NOT NULL,
    "sede" TEXT NOT NULL,
    "descripcion" VARCHAR(400) NOT NULL DEFAULT '',
    "estado" VARCHAR(20) NOT NULL DEFAULT 'abierta',
    "recepcionFecha" VARCHAR(10),
    "recepcionHora" VARCHAR(5),
    "revisionFecha" VARCHAR(10),
    "revisionHora" VARCHAR(5),
    "publicacionFecha" VARCHAR(10),
    "publicacionHora" VARCHAR(5),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ediciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ejes_tematicos" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL DEFAULT '',
    "responsable" TEXT NOT NULL DEFAULT '',
    "trabajos" INTEGER NOT NULL DEFAULT 0,
    "edicionId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ejes_tematicos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tipos_trabajo" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "extension" TEXT NOT NULL,
    "formato" TEXT NOT NULL,
    "coautores" BOOLEAN NOT NULL DEFAULT false,
    "maxCoautores" INTEGER NOT NULL DEFAULT 0,
    "edicionId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tipos_trabajo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "criterios" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL DEFAULT '',
    "peso" INTEGER NOT NULL,
    "edicionId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "criterios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "formatos" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,

    CONSTRAINT "formatos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "formatos_nombre_key" ON "formatos"("nombre");

-- AddForeignKey
ALTER TABLE "ejes_tematicos" ADD CONSTRAINT "ejes_tematicos_edicionId_fkey" FOREIGN KEY ("edicionId") REFERENCES "ediciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tipos_trabajo" ADD CONSTRAINT "tipos_trabajo_edicionId_fkey" FOREIGN KEY ("edicionId") REFERENCES "ediciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "criterios" ADD CONSTRAINT "criterios_edicionId_fkey" FOREIGN KEY ("edicionId") REFERENCES "ediciones"("id") ON DELETE CASCADE ON UPDATE CASCADE;
