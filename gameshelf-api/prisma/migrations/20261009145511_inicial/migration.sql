-- CreateTable
CREATE TABLE "VideoJuego" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "genero" TEXT NOT NULL,
    "plataforma" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Usuario" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "correo" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Resenya" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "puntuacion" INTEGER NOT NULL,
    "comentario" TEXT NOT NULL,
    "videojuegoId" INTEGER NOT NULL,
    "usuarioId" INTEGER NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_correo_key" ON "Usuario"("correo");
