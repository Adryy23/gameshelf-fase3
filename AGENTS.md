# AGENTS.md — Contexto del proyecto GameShelf Fase 3

> Archivo de contexto para agentes que trabajen en este repositorio.
> Última actualización: 25 de noviembre de 2026.
> **No forma parte de la entrega**: no incluirlo en el zip ni en la memoria.

---

## 1. Resumen

**GameShelf** es un proyecto incremental de prácticas del ciclo **DAW** del
**IES Julio Verne** (Bargas, Toledo), asignatura **PDAUF**, curso **2026–2027**.

- **Autor:** Adrián Botonero.
- **Fase actual:** Bloque 3 — despliegue con Git + GitHub + Render.
- **Ruta local:** `D:\2 DAW\Framework (PDAUF)`.
- **Backend:** Express 5 + Prisma 6 + SQLite.
- **Frontend:** React 19 + Vite 8.
- **Objetivo:** mantener el CRUD real de las fases anteriores y preparar el
  proyecto para publicarlo en GitHub y desplegarlo en Render.

La aplicación no usa mocks. El Frontend consume la API real y las escrituras
van protegidas con la cabecera `x-api-key`.

---

## 2. Estado actual

- La Fase 2 está terminada y conserva su memoria en
  `gameshelf-frontend/docs/memoria.pdf`.
- La Fase 3 está preparada en local:
  - Backend adaptado a producción.
  - CORS mediante `FRONTEND_URL`.
  - Ruta de salud `/health`.
  - Migraciones y semilla repetible al arrancar.
  - Logs de peticiones para diagnosticar incidencias.
  - README, guía de despliegue, incidencia y borrador de memoria.
- La rama local se ha renombrado a `main`.
- **El repositorio ya está publicado en GitHub:**
  `https://github.com/Adryy23/gameshelf-fase3`.
- **Todavía no hay servicios de Render creados.** No hay credenciales de Render
  en este equipo. Por eso las URLs públicas están pendientes y aparecen como
  `<...>` en la documentación.
- Se ha añadido `render.yaml` para crear los dos servicios de Render como
  Blueprint. El Blueprint está validado contra el esquema de Render.
- La credencial de GitHub está guardada en el equipo y pertenece a `Adryy23`;
  no se ha expuesto ningún token.
- El archivo `Bloque 3_Proyecto incremental.docx` es material del enunciado y
  no forma parte del código.

---

## 3. Estructura

```text
D:\2 DAW\Framework (PDAUF)\
├── gameshelf-api/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── seed.js              Semilla repetible
│   │   ├── migrations/
│   │   └── dev.db               Local, ignorado por Git
│   ├── .env.example
│   ├── index.js
│   ├── package.json
│   └── README.md
├── gameshelf-frontend/
│   ├── docs/memoria.pdf
│   ├── public/
│   ├── src/
│   │   ├── components/          9 componentes
│   │   ├── services/api.js
│   │   ├── utils/sessionStorage.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── README.md
│   ├── package.json
│   └── vite.config.js
├── docs/
│   ├── DESPLIEGUE_FASE3.md
│   ├── INCIDENCIA_FASE3.md
│   └── MEMORIA_FASE3.md
├── render.yaml                  Blueprint de Render
├── .gitignore
├── .node-version
├── README.md
└── AGENTS.md
```

---

## 4. Stack y comandos

### Backend

- Node.js 22 (`.node-version`).
- Express 5, Prisma 6, SQLite, CORS, dotenv.

```powershell
cd gameshelf-api
npm install
Copy-Item .env.example .env
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm start
```

Comandos de producción:

```powershell
npm run start:prod   # migrate deploy + seed + servidor
npm run db:deploy    # solo migraciones
npm run db:seed      # solo semilla
```

El build de Render ejecuta `npm install && npx prisma generate`. No hay
`postinstall` para que una instalación limpia sin `.env` no falle.

### Frontend

- React 19, Vite 8, ESLint.

```powershell
cd gameshelf-frontend
npm install
Copy-Item .env.example .env
npm run dev
```

```powershell
npm run lint
npm run build
```

---

## 5. Variables de entorno

### Backend

| Variable | Uso |
|---|---|
| `NODE_ENV` | `development` local / `production` Render |
| `DATABASE_URL` | `file:./dev.db` |
| `PORT` | 3000 local; Render lo asigna |
| `FRONTEND_URL` | Origen permitido por CORS, sin barra final |
| `API_KEY` | Clave de escritura; distinta en producción |

### Frontend

| Variable | Uso |
|---|---|
| `VITE_API_URL` | URL pública del Backend, sin barra final |

No se versionan `.env`, bases de datos ni secretos. Solo se entregan los
`.env.example`.

---

## 6. Backend preparado para producción

- Escucha en `process.env.PORT` y en `0.0.0.0`.
- En producción, CORS solo permite `FRONTEND_URL`.
- En local añade `http://localhost:5173` y `http://127.0.0.1:5173`.
- Si falta `FRONTEND_URL` en producción, avisa y no permite ningún origen
  (no usa `*`).
- Si falta `API_KEY` en producción, el proceso termina con error.
- `GET /health` comprueba servidor y base de datos.
- Log de peticiones: `MÉTODO ruta -> estado (ms)`. No registra cabeceras ni
  cuerpos, así que no expone la clave.
- El manejador de errores devuelve mensajes genéricos; las trazas quedan en
  los logs del servidor.
- `start:prod` ejecuta `prisma migrate deploy`, `node prisma/seed.js` y
  `node index.js`.
- La semilla es idempotente: usuarios con `upsert`, videojuegos y reseñas con
  comprobación previa.

---

## 7. API

| Método | Ruta | Protegida |
|---|---|---|
| GET | `/` | No |
| GET | `/health` | No |
| GET | `/videojuegos` | No |
| GET | `/usuarios` | No |
| GET | `/resenyas` | No |
| POST | `/videojuegos` | Sí |
| PATCH | `/videojuegos/:id` | Sí |
| DELETE | `/videojuegos/:id` | Sí |
| POST | `/resenyas` | Sí |
| DELETE | `/resenyas/:id` | Sí |

Las escrituras requieren `x-api-key`.

---

## 8. Despliegue en Render

### Backend

| Ajuste | Valor |
|---|---|
| Tipo | Web Service |
| Root Directory | `gameshelf-api` |
| Build Command | `npm install && npx prisma generate` |
| Start Command | `npm run start:prod` |
| Health Check Path | `/health` |
| Variables | `NODE_VERSION=22`, `NODE_ENV=production`, `DATABASE_URL=file:./dev.db`, `API_KEY=<secreta>`, `FRONTEND_URL=https://<frontend>` |

### Frontend

| Ajuste | Valor |
|---|---|
| Tipo | Static Site |
| Root Directory | `gameshelf-frontend` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |
| Variable | `NODE_VERSION=22`, `VITE_API_URL=https://<backend>` |

Orden: Backend → Frontend → actualizar `FRONTEND_URL` del Backend y
redesplegar. El Backend va primero porque el Frontend necesita su URL en el
build; el Frontend va después porque el Backend necesita su origen para CORS.

`VITE_API_URL` se incrusta en el build: si cambia, hay que reconstruir el
Frontend.

### Blueprint

El repositorio incluye `render.yaml`, que crea los dos servicios y enlaza
`FRONTEND_URL` y `VITE_API_URL` con las URLs de Render. Se aplica desde
**New +** → **Blueprint**. `API_KEY` se pide en el panel y no se versiona. Si el
Blueprint falla, se usa la configuración manual de las tablas anteriores.

---

## 9. Git y GitHub

- Repositorio Git en la raíz, sin repositorios anidados.
- Rama principal: `main`.
- Remoto: `https://github.com/Adryy23/gameshelf-fase3.git`.
- `.gitignore` excluye `node_modules`, `dist`, `.env`, `*.db`, `generated`,
  `target`, `.zip` y `gameshelf-api/backend/`.
- `gameshelf-api/prisma/dev.db` está fuera del índice de Git.
- Historial con más de 8 commits.

Para publicar cambios:

```powershell
git push
```

Render puede desplegar automáticamente cada push a `main`. El rollback se hace
desde el panel de Render.

---

## 10. Entrega de la Fase 3

La entrega es el **repositorio**, no un zip. Incluye:

- Código final en GitHub.
- README actualizado.
- Memoria Fase 3 en PDF de 5 a 7 páginas.
- Capturas de deploy, autodeploy, logs y configuración, sin secretos.
- URLs públicas del Frontend y del Backend.
- Repositorio accesible para el profesorado (si es privado, añadirlo como
  colaborador).

El zip `PDAUF-BotoneroAdrian_Fase2.zip` y la memoria de la Fase 2 son
material histórico y no forman parte de la entrega de la Fase 3.

---

## 11. Verificaciones realizadas

- `npm run start:prod` con una base temporal:
  - crea la base con `prisma migrate deploy`;
  - aplica la semilla;
  - arranca en el puerto indicado;
  - `/health` responde `status: ok`.
- Build limpio en una carpeta temporal: `npm ci` y `npx prisma generate`
  generan el cliente de Prisma sin depender de `postinstall`.
- Semilla ejecutada dos veces: 2 usuarios, 2 videojuegos y 1 reseña, sin
  duplicados.
- CORS de producción: permite el origen de `FRONTEND_URL` y no devuelve
  cabecera para otro origen.
- Petición con clave incorrecta: `401` y log
  `POST /videojuegos -> 401 (33 ms)`.
- CRUD local: GET, POST, PATCH y DELETE correctos.
- Frontend: `npm run lint` y `npm run build` correctos.
- `render.yaml` validado contra el esquema oficial de Render.
- Repositorio publicado en GitHub con la rama `main`.
- No hay `.env`, `.db`, `node_modules` ni `dist` versionados.

---

## 12. Reglas para futuros agentes

- Trabajar en español y mantener el tono sencillo de estudiante.
- No crear otro proyecto: continuar GameShelf.
- No añadir mocks; usar la API real.
- No versionar secretos, `.env`, bases de datos ni `node_modules`.
- No borrar `memoria.pdf` ni `gameshelf-frontend/docs/memoria.pdf`.
- No borrar `docs/capturas/` sin permiso; solo excluirlo de entregas si se pide.
- Si se cambia `VITE_API_URL`, recordar que hay que reconstruir el Frontend.
- Si se cambia `FRONTEND_URL`, redesplegar el Backend.
- Si se toca el Backend, probar `/health`, CRUD y logs.
- Si se toca el Frontend, ejecutar `npm run lint` y `npm run build`.
- Si se añaden variables, actualizar `.env.example`, README y esta guía.
- No afirmar que hay despliegue real hasta que existan URLs de Render.

---

## 13. Limitaciones conocidas

- SQLite en Render Free usa disco efímero: los datos pueden perderse al
  reiniciar o redesplegar.
- El plan Free puede apagar el servicio por inactividad; la primera petición
  puede tardar hasta un minuto (arranque en frío).
- `x-api-key` es una protección didáctica, no autenticación de producción.
- No hay tests automatizados reales.
- `npm audit` del Backend reporta vulnerabilidades de dependencias; no impiden
  el funcionamiento de la práctica.
- El despliegue real en GitHub/Render queda pendiente de las cuentas del autor.
