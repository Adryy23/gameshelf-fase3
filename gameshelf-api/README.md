# GameShelf API

Backend del proyecto **GameShelf** (Fase 1), actualizado para la Fase 2 con:

- CORS para el Frontend de Vite (`http://localhost:5173`), incluidas las
  peticiones preflight `OPTIONS`.
- Protección de las operaciones de escritura mediante la cabecera
  `x-api-key`.
- Rutas `PATCH` y `DELETE` de videojuegos y `DELETE` de reseñas.
- Validación de datos y respuestas de error en JSON.

## Puesta en marcha

```bash
npm install
npx prisma generate
npx prisma migrate deploy   # o `npx prisma migrate dev` en desarrollo
npm start
```

La API queda en `http://localhost:3000`.

Crea un archivo `.env` partiendo de `.env.example`. Ejemplo de variables:

```env
DATABASE_URL="file:./dev.db"
PORT=3000
CORS_ORIGIN="http://localhost:5173"
API_KEY="una-clave-local"
```

`API_KEY` no se entrega en el repositorio. El Frontend pide esa clave al
usuario y la guarda únicamente en `sessionStorage`.

## Endpoints

| Método | Ruta | Protegido | Descripción |
| --- | --- | --- | --- |
| GET | `/` | No | Información de la API |
| GET | `/videojuegos` | No | Lista de videojuegos |
| POST | `/videojuegos` | Sí | Crea un videojuego |
| PATCH | `/videojuegos/:id` | Sí | Modifica un videojuego |
| DELETE | `/videojuegos/:id` | Sí | Elimina un videojuego y sus reseñas |
| GET | `/usuarios` | No | Lista de usuarios |
| POST | `/usuarios` | Sí | Crea un usuario |
| GET | `/resenyas` | No | Lista de reseñas |
| POST | `/resenyas` | Sí | Crea una reseña |
| DELETE | `/resenyas/:id` | Sí | Elimina una reseña |

Las operaciones protegidas requieren:

```http
x-api-key: <clave configurada en API_KEY>
```

## Ejemplo con curl

```bash
curl -X POST http://localhost:3000/videojuegos ^
  -H "Content-Type: application/json" ^
  -H "x-api-key: TU_CLAVE" ^
  -d "{\"nombre\":\"Hades\",\"genero\":\"Acción\",\"plataforma\":\"PC\"}"
```

En Windows PowerShell se puede usar `curl.exe` para evitar el alias de
`Invoke-WebRequest`.
