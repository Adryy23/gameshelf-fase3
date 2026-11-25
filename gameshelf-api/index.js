// GameShelf API - Fase 1 ampliada para el Frontend de la Fase 2 y preparada
// para desplegarse en Render (Fase 3).
// Express + Prisma + SQLite.
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");

const app = express();
const prisma = new PrismaClient();
const PORT = Number(process.env.PORT) || 3000;
const esProduccion = process.env.NODE_ENV === "production";

if (!process.env.DATABASE_URL) {
    console.error("ERROR: DATABASE_URL no está configurada.");
    process.exit(1);
}

// En producción solo se permite el dominio público del Frontend. En local se
// añaden las direcciones habituales de Vite para no tener que configurarlas.
const origenesLocales = ["http://localhost:5173", "http://127.0.0.1:5173"];
const origenConfigurado =
    process.env.FRONTEND_URL || (!esProduccion ? process.env.CORS_ORIGIN : "") || "";
const origenesConfigurados = origenConfigurado
    .split(",")
    .map((origen) => origen.trim().replace(/\/+$/, ""))
    .filter(Boolean);
const origenesPermitidos = esProduccion
    ? origenesConfigurados
    : [...new Set([...origenesLocales, ...origenesConfigurados])];

if (esProduccion && origenesPermitidos.length === 0) {
    console.error(
        "AVISO: FRONTEND_URL no está configurada. CORS no permitirá ningún origen hasta configurarla."
    );
}

if (esProduccion && !process.env.API_KEY) {
    console.error("ERROR: API_KEY no está configurada en producción.");
    process.exit(1);
}

app.disable("x-powered-by");

// Log sencillo de peticiones para poder diagnosticar incidencias en Render.
// No se muestran cabeceras ni cuerpos, así que la clave no aparece en el log.
app.use((req, res, next) => {
    const inicio = Date.now();

    res.on("finish", () => {
        const duracion = Date.now() - inicio;
        console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${duracion} ms)`);
    });

    next();
});

app.use(express.json({ limit: "100kb" }));

app.use(
    cors({
        origin: origenesPermitidos,
        methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "x-api-key"],
        optionsSuccessStatus: 204
    })
);

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------
function textoValido(valor) {
    return typeof valor === "string" && valor.trim().length > 0;
}

function idValido(valor) {
    const numero = Number(valor);
    return Number.isInteger(numero) && numero > 0;
}

function esNoEncontrado(error) {
    return error && error.code === "P2025";
}

// Comprueba la clave de edición que viaja en la cabecera x-api-key.
function requiereClave(req, res, next) {
    const claveEsperada = process.env.API_KEY;

    if (!claveEsperada) {
        return res.status(500).json({
            error: "El servidor no tiene configurada la variable API_KEY."
        });
    }

    if (req.get("x-api-key") !== claveEsperada) {
        return res.status(401).json({
            error: "Clave de edición no válida o ausente."
        });
    }

    return next();
}

function leerDatosVideojuego(cuerpo, { parcial = false } = {}) {
    if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) {
        return { error: "El cuerpo de la petición debe ser un objeto JSON." };
    }

    const datos = {};

    for (const campo of ["nombre", "genero", "plataforma"]) {
        const valor = cuerpo[campo];

        if (valor === undefined) {
            if (!parcial) {
                return { error: `El campo "${campo}" es obligatorio.` };
            }
            continue;
        }

        if (!textoValido(valor)) {
            return { error: `El campo "${campo}" no puede estar vacío.` };
        }

        datos[campo] = valor.trim();
    }

    if (parcial && Object.keys(datos).length === 0) {
        return { error: "No se ha enviado ningún campo para actualizar." };
    }

    return { datos };
}

function leerDatosResenya(cuerpo) {
    if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) {
        return { error: "El cuerpo de la petición debe ser un objeto JSON." };
    }

    if (!idValido(cuerpo.videojuegoId)) {
        return { error: "El videojuego seleccionado no es válido." };
    }

    if (!idValido(cuerpo.usuarioId)) {
        return { error: "El usuario seleccionado no es válido." };
    }

    const puntuacion = Number(cuerpo.puntuacion);

    if (!Number.isInteger(puntuacion) || puntuacion < 1 || puntuacion > 5) {
        return { error: "La puntuación debe ser un número entero entre 1 y 5." };
    }

    if (!textoValido(cuerpo.comentario)) {
        return { error: "El comentario no puede estar vacío." };
    }

    if (cuerpo.comentario.trim().length > 500) {
        return { error: "El comentario no puede superar los 500 caracteres." };
    }

    return {
        datos: {
            videojuegoId: Number(cuerpo.videojuegoId),
            usuarioId: Number(cuerpo.usuarioId),
            puntuacion,
            comentario: cuerpo.comentario.trim()
        }
    };
}

// ---------------------------------------------------------------------------
// Rutas públicas de lectura (GET)
// ---------------------------------------------------------------------------
app.get("/", (req, res) => {
    res.json({
        mensaje: "Bienvenido a GameShelf API",
        endpoints: [
            "GET /health",
            "GET /videojuegos",
            "GET /usuarios",
            "GET /resenyas",
            "POST /videojuegos (protegido)",
            "PATCH /videojuegos/:id (protegido)",
            "DELETE /videojuegos/:id (protegido)",
            "POST /resenyas (protegido)",
            "DELETE /resenyas/:id (protegido)"
        ]
    });
});

// Ruta de salud para Render y para comprobar que la base de datos responde.
app.get("/health", async (req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;

        return res.json({
            status: "ok",
            servicio: "gameshelf-api",
            entorno: process.env.NODE_ENV || "development"
        });
    } catch (error) {
        console.error("Healthcheck fallido:", error.message);

        return res.status(503).json({
            status: "error",
            servicio: "gameshelf-api"
        });
    }
});

app.get("/videojuegos", async (req, res) => {
    try {
        const videojuegos = await prisma.videojuego.findMany({
            orderBy: { id: "asc" }
        });

        res.json(videojuegos);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Error al obtener los videojuegos."
        });
    }
});

app.get("/usuarios", async (req, res) => {
    try {
        const usuarios = await prisma.usuario.findMany({
            orderBy: { id: "asc" }
        });

        res.json(usuarios);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Error al obtener los usuarios."
        });
    }
});

app.get("/resenyas", async (req, res) => {
    try {
        const resenyas = await prisma.resenya.findMany({
            orderBy: { id: "asc" }
        });

        res.json(resenyas);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Error al obtener las reseñas."
        });
    }
});

// ---------------------------------------------------------------------------
// Videojuegos: escritura protegida
// ---------------------------------------------------------------------------
app.post("/videojuegos", requiereClave, async (req, res) => {
    const { datos, error } = leerDatosVideojuego(req.body);

    if (error) {
        return res.status(400).json({ error });
    }

    try {
        const videojuego = await prisma.videojuego.create({ data: datos });
        return res.status(201).json(videojuego);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: "Error al añadir el videojuego."
        });
    }
});

app.patch("/videojuegos/:id", requiereClave, async (req, res) => {
    const id = Number(req.params.id);

    if (!idValido(id)) {
        return res.status(400).json({ error: "El id del videojuego no es válido." });
    }

    const { datos, error } = leerDatosVideojuego(req.body, { parcial: true });

    if (error) {
        return res.status(400).json({ error });
    }

    try {
        const videojuego = await prisma.videojuego.update({
            where: { id },
            data: datos
        });

        return res.json(videojuego);
    } catch (error) {
        if (esNoEncontrado(error)) {
            return res.status(404).json({
                error: "El videojuego que se quiere modificar no existe."
            });
        }

        console.error(error);
        return res.status(500).json({
            error: "Error al modificar el videojuego."
        });
    }
});

app.delete("/videojuegos/:id", requiereClave, async (req, res) => {
    const id = Number(req.params.id);

    if (!idValido(id)) {
        return res.status(400).json({ error: "El id del videojuego no es válido." });
    }

    try {
        const videojuego = await prisma.videojuego.findUnique({ where: { id } });

        if (!videojuego) {
            return res.status(404).json({
                error: "El videojuego que se quiere eliminar no existe."
            });
        }

        // El esquema de la Fase 1 guarda las reseñas con videojuegoId, pero sin
        // una relación declarada en Prisma. Para no dejar reseñas huérfanas,
        // ambas operaciones se ejecutan en una transacción.
        await prisma.$transaction([
            prisma.resenya.deleteMany({ where: { videojuegoId: id } }),
            prisma.videojuego.delete({ where: { id } })
        ]);

        return res.json({
            mensaje: "Videojuego eliminado correctamente.",
            id
        });
    } catch (error) {
        if (esNoEncontrado(error)) {
            return res.status(404).json({
                error: "El videojuego que se quiere eliminar no existe."
            });
        }

        console.error(error);
        return res.status(500).json({
            error: "Error al eliminar el videojuego."
        });
    }
});

// ---------------------------------------------------------------------------
// Reseñas: alta y borrado protegidos
// ---------------------------------------------------------------------------
app.post("/resenyas", requiereClave, async (req, res) => {
    const { datos, error } = leerDatosResenya(req.body);

    if (error) {
        return res.status(400).json({ error });
    }

    try {
        const [videojuego, usuario] = await Promise.all([
            prisma.videojuego.findUnique({ where: { id: datos.videojuegoId } }),
            prisma.usuario.findUnique({ where: { id: datos.usuarioId } })
        ]);

        if (!videojuego) {
            return res.status(404).json({
                error: "El videojuego seleccionado no existe."
            });
        }

        if (!usuario) {
            return res.status(404).json({
                error: "El usuario seleccionado no existe."
            });
        }

        const resenya = await prisma.resenya.create({ data: datos });
        return res.status(201).json(resenya);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: "Error al añadir la reseña."
        });
    }
});

app.delete("/resenyas/:id", requiereClave, async (req, res) => {
    const id = Number(req.params.id);

    if (!idValido(id)) {
        return res.status(400).json({ error: "El id de la reseña no es válido." });
    }

    try {
        await prisma.resenya.delete({ where: { id } });
        return res.json({
            mensaje: "Reseña eliminada correctamente.",
            id
        });
    } catch (error) {
        if (esNoEncontrado(error)) {
            return res.status(404).json({
                error: "La reseña que se quiere eliminar no existe."
            });
        }

        console.error(error);
        return res.status(500).json({
            error: "Error al eliminar la reseña."
        });
    }
});

// ---------------------------------------------------------------------------
// 404 y tratamiento centralizado de errores
// ---------------------------------------------------------------------------
app.use((req, res) => {
    res.status(404).json({ error: "Ruta no encontrada." });
});

app.use((error, req, res, next) => {
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({ error: "El cuerpo JSON no es válido." });
    }

    // El detalle queda en los logs del servidor. Al cliente se le devuelve un
    // mensaje genérico para no exponer trazas ni información interna.
    console.error(error);
    return res.status(500).json({ error: "Error interno del servidor." });
});

// Iniciar servidor. Render necesita escuchar en 0.0.0.0.
app.listen(PORT, "0.0.0.0", () => {
    console.log(`GameShelf API escuchando en el puerto ${PORT}`);
    console.log(`CORS permitido para: ${origenesPermitidos.join(", ")}`);
    console.log(
        process.env.API_KEY
            ? "Clave de edición configurada."
            : "AVISO: falta API_KEY en el archivo .env."
    );
});
