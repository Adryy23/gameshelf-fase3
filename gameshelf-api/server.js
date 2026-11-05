// Importamos Express para crear el servidor.
const express = require('express');

// Creamos la aplicación.
const app = express();

// Permitimos recibir datos en formato JSON.
app.use(express.json());

// Creamos una ruta inicial para comprobar que funciona.
app.get('/', (req, res) => {
    res.json({
        mensaje: 'GameShelf API funcionando.'
    });
});

// Indicamos el puerto del servidor.
const PORT = 3000;

// Ponemos el servidor en marcha.
app.listen(PORT, () => {
    console.log(`Servidor iniciado en http://localhost:${PORT}`)
})