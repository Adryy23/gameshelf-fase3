// Semilla repetible de GameShelf.
// Se puede ejecutar varias veces sin crear datos duplicados.
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const usuarios = [
    { nombre: "Adrian", correo: "adrian@gmail.com" },
    { nombre: "Ana", correo: "ana2@example.com" }
];

const videojuegos = [
    { nombre: "Minecraft", genero: "Supervivencia", plataforma: "PC" },
    { nombre: "Valorant", genero: "Shooter", plataforma: "PC" }
];

const resenyas = [
    {
        correoUsuario: "adrian@gmail.com",
        nombreVideojuego: "Minecraft",
        puntuacion: 5,
        comentario: "Un juego muy divertido"
    }
];

async function crearUsuarios() {
    for (const usuario of usuarios) {
        await prisma.usuario.upsert({
            where: { correo: usuario.correo },
            update: { nombre: usuario.nombre },
            create: usuario
        });
    }
}

async function crearVideojuegos() {
    for (const videojuego of videojuegos) {
        const existente = await prisma.videojuego.findFirst({
            where: videojuego
        });

        if (!existente) {
            await prisma.videojuego.create({ data: videojuego });
        }
    }
}

async function crearResenyas() {
    for (const resenya of resenyas) {
        const usuario = await prisma.usuario.findUnique({
            where: { correo: resenya.correoUsuario }
        });
        const videojuego = await prisma.videojuego.findFirst({
            where: { nombre: resenya.nombreVideojuego }
        });

        if (!usuario || !videojuego) {
            continue;
        }

        const existente = await prisma.resenya.findFirst({
            where: {
                videojuegoId: videojuego.id,
                usuarioId: usuario.id,
                comentario: resenya.comentario
            }
        });

        if (!existente) {
            await prisma.resenya.create({
                data: {
                    puntuacion: resenya.puntuacion,
                    comentario: resenya.comentario,
                    videojuegoId: videojuego.id,
                    usuarioId: usuario.id
                }
            });
        }
    }
}

async function main() {
    await crearUsuarios();
    await crearVideojuegos();
    await crearResenyas();

    const [totalUsuarios, totalVideojuegos, totalResenyas] = await Promise.all([
        prisma.usuario.count(),
        prisma.videojuego.count(),
        prisma.resenya.count()
    ]);

    console.log(
        `Semilla aplicada: ${totalUsuarios} usuarios, ${totalVideojuegos} videojuegos y ${totalResenyas} reseñas.`
    );
}

main()
    .catch((error) => {
        console.error("Error al aplicar la semilla:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
