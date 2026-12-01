-- CreateEnum
CREATE TYPE "RolUsuario" AS ENUM ('autor', 'revisor', 'ambos', 'comite');

-- CreateTable
CREATE TABLE "usuarios" (
    "id" SERIAL NOT NULL,
    "nombres" TEXT NOT NULL,
    "apellidos" TEXT NOT NULL,
    "correo" TEXT NOT NULL,
    "institucion" TEXT NOT NULL,
    "carrera" TEXT,
    "codigoAlumno" TEXT,
    "contrasenaHash" TEXT NOT NULL,
    "rol" "RolUsuario" NOT NULL,
    "terminosAceptadosAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_InteresesRevision" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_InteresesRevision_AB_pkey" PRIMARY KEY ("A", "B")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_correo_key" ON "usuarios"("correo");

-- CreateIndex
CREATE INDEX "_InteresesRevision_B_index" ON "_InteresesRevision"("B");

-- AddForeignKey
ALTER TABLE "_InteresesRevision" ADD CONSTRAINT "_InteresesRevision_A_fkey" FOREIGN KEY ("A") REFERENCES "ejes_tematicos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_InteresesRevision" ADD CONSTRAINT "_InteresesRevision_B_fkey" FOREIGN KEY ("B") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
