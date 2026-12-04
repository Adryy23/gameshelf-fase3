# GameShelf API

Backend del proyecto **GameShelf**, actualizado para la Fase 2 y preparado para
el despliegue de la Fase 3.

Incluye:

- API REST con Express 5, Prisma 6 y SQLite.
- CORS limitado al Frontend configurado en `FRONTEND_URL`.
- Protección de escrituras con la cabecera `x-api-key`.
- Validación de datos y respuestas de error en JSON.
- Ruta de salud `GET /health`.
- Migraciones y semilla repetible al arrancar en producción.

## Puesta en marcha local

```powershell
npm install
Copy-Item .env.example .env
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm start
```

La API queda en `http://localhost:3000` y la salud en
`http://localhost:3000/health`.

## Variables de entorno

Copia `.env.example` y ajusta los valores:

```env
NODE_ENV=development
DATABASE_URL="file:./dev.db"
PORT=3000
FRONTEND_URL="http://localhost:5173"
API_KEY="una-clave-local"
```

`API_KEY` no se entrega en el repositorio. El Frontend pide esa clave al
usuario y la guarda únicamente en `sessionStorage`.

En producción, `FRONTEND_URL` debe ser la URL pública del Frontend, sin barra
final, y `API_KEY` debe ser distinta de la de local.

## Comandos

```powershell
npm start          # Arranca la API (sin migraciones)
npm run start:prod # Migraciones + semilla + servidor (Render)
npm run dev        # Node en modo watch
npm run db:generate # Genera el cliente de Prisma
npm run db:deploy  # Aplica migraciones
npm run db:seed    # Aplica la semilla repetible
npm run db:studio  # Abre Prisma Studio
```

## Endpoints

| Método | Ruta | Protegido | Descripción |
| --- | --- | --- | --- |
| GET | `/` | No | Información de la API |
| GET | `/health` | No | Estado del servicio y de la base de datos |
| GET | `/videojuegos` | No | Lista de videojuegos |
| POST | `/videojuegos` | Sí | Crea un videojuego |
| PATCH | `/videojuegos/:id` | Sí | Modifica un videojuego |
| DELETE | `/videojuegos/:id` | Sí | Elimina un videojuego y sus reseñas |
| GET | `/usuarios` | No | Lista de usuarios |
| GET | `/resenyas` | No | Lista de reseñas |
| POST | `/resenyas` | Sí | Crea una reseña |
| DELETE | `/resenyas/:id` | Sí | Elimina una reseña |

Las operaciones protegidas requieren:

```http
x-api-key: <clave configurada en API_KEY>
```

## Ejemplo con curl

```powershell
curl.exe -X POST http://localhost:3000/videojuegos `
  -H "Content-Type: application/json" `
  -H "x-api-key: TU_CLAVE" `
  -d "{\"nombre\":\"Hades\",\"genero\":\"Accion\",\"plataforma\":\"PC\"}"
```

## Despliegue en Render

| Ajuste | Valor |
| --- | --- |
| Root Directory | `gameshelf-api` |
| Build Command | `npm install && npx prisma generate` |
| Start Command | `npm run start:prod` |
| Health Check Path | `/health` |

Variables de producción: `NODE_VERSION`, `NODE_ENV`, `DATABASE_URL`, `API_KEY`
y `FRONTEND_URL`. La API pública está en
<https://gameshelf-api-2vdr.onrender.com> y la explicación completa de GitHub y
Render está en el [README principal](../README.md).
