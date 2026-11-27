# GameShelf — Proyecto incremental Fase 3

Aplicación web de biblioteca de videojuegos y reseñas. La Fase 2 aporta el
Frontend en **React + Vite** y la Fase 3 prepara el proyecto para **GitHub y
Render**.

**Autor:** Adrián Botonero.
**Asignatura:** Programación de Aplicaciones utilizando Frameworks (PDAUF).
**Fase:** Bloque 3 — despliegue con Git + GitHub + Render.

```text
gameshelf-api/       Backend Express + Prisma + SQLite
gameshelf-frontend/  Frontend React + Vite
```

La aplicación no usa mocks: el Frontend consume la API real del Backend.

---

## 1. Puesta en marcha local

### Backend

```powershell
cd gameshelf-api
Copy-Item .env.example .env
npm install
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm start
```

La API queda en `http://localhost:3000`.
La ruta de salud es `http://localhost:3000/health`.

### Frontend

```powershell
cd gameshelf-frontend
Copy-Item .env.example .env
npm install
npm run dev
```

La aplicación queda en `http://localhost:5173`.

En la interfaz hay que introducir la misma clave configurada en `API_KEY`
para poder crear, editar o borrar datos.

---

## 2. Variables de entorno

Los archivos `.env` reales no se suben al repositorio. Solo se entregan los
`.env.example`.

### Backend

| Variable | Función | Dónde se configura |
|---|---|---|
| `NODE_ENV` | `development` en local y `production` en Render | `.env` local / Render |
| `DATABASE_URL` | Ruta de SQLite: `file:./dev.db` | `.env` local / Render |
| `PORT` | Puerto del servidor; en local 3000 y Render lo asigna | `.env` local / Render |
| `FRONTEND_URL` | URL del Frontend permitida por CORS, sin barra final | `.env` local / Render |
| `API_KEY` | Clave para las escrituras (`x-api-key`) | `.env` local / Render |

### Frontend

| Variable | Función | Dónde se configura |
|---|---|---|
| `VITE_API_URL` | URL pública del Backend, sin barra final | `.env` local / Render |

> `VITE_API_URL` se incrusta en el build de Vite. Si cambia, hay que volver a
> construir y desplegar el Frontend.

---

## 3. Preparación para producción

### Backend

- Escucha en `process.env.PORT` y en `0.0.0.0`, como necesita Render.
- En producción solo acepta como origen CORS la URL indicada en `FRONTEND_URL`.
- En local añade automáticamente `http://localhost:5173` y
  `http://127.0.0.1:5173`.
- `npm run start:prod` ejecuta, en este orden:
  1. `prisma migrate deploy` — crea o actualiza la base de datos.
  2. `node prisma/seed.js` — aplica la semilla de forma repetible.
  3. `node index.js` — arranca la API.
- `GET /health` comprueba que el servidor y la base de datos responden.
- El manejador de errores devuelve mensajes genéricos y no envía trazas al
  cliente. El detalle queda en los logs del servidor.
- Las peticiones se registran en los logs sin cabeceras ni cuerpos, para no
  mostrar la clave.

### Frontend

- Se construye con `npm run build` y se publica la carpeta `dist`.
- La URL del Backend se toma de `VITE_API_URL`.
- No hay secretos en variables `VITE_*`.

---

## 4. Despliegue en Render

> El repositorio ya está publicado en
> [github.com/Adryy23/gameshelf-fase3](https://github.com/Adryy23/gameshelf-fase3).
> Los servicios de Render todavía no están creados.

### 4.0. Opción rápida: Blueprint `render.yaml`

El repositorio incluye un archivo `render.yaml` que define los dos servicios.
En Render:

1. Entrar en **New +** → **Blueprint**.
2. Conectar el repositorio `Adryy23/gameshelf-fase3`.
3. Render lee `render.yaml` y muestra los servicios `gameshelf-api` y
   `gameshelf-frontend`.
4. Escribir una `API_KEY` segura cuando la pida y aplicar el Blueprint.

El Blueprint configura automáticamente el build, el arranque, el health check,
la versión de Node y las URLs cruzadas entre Frontend y Backend. Después hay que
comprobar que los dos deploys terminan correctamente y probar el CRUD público.

Las secciones 4.1 a 4.3 explican la misma configuración hecha a mano. Sirven
para entender cada ajuste y como alternativa si el Blueprint falla.

### 4.1. Backend como Web Service

| Ajuste | Valor |
|---|---|
| Tipo | Web Service |
| Runtime | Node |
| Root Directory | `gameshelf-api` |
| Build Command | `npm install && npx prisma generate` |
| Start Command | `npm run start:prod` |
| Health Check Path | `/health` |
| Plan | Free |

Variables de entorno del Backend:

```text
NODE_VERSION=22
NODE_ENV=production
DATABASE_URL=file:./dev.db
API_KEY=<clave-segura-de-produccion>
FRONTEND_URL=https://<frontend>.onrender.com
```

`API_KEY` debe ser distinta de la clave usada en local.

### 4.2. Frontend como Static Site

| Ajuste | Valor |
|---|---|
| Tipo | Static Site |
| Root Directory | `gameshelf-frontend` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |
| Plan | Free |

Variable de entorno del Frontend:

```text
NODE_VERSION=22
VITE_API_URL=https://<backend>.onrender.com
```

### 4.3. Orden de despliegue manual

1. Crear el Backend y comprobar que `/health` responde.
2. Crear el Frontend con `VITE_API_URL` apuntando al Backend.
3. Copiar la URL pública del Frontend en `FRONTEND_URL` del Backend y
   redesplegar el Backend.
4. Probar el CRUD completo desde la URL pública del Frontend.

El Backend va primero porque el Frontend necesita su URL para construir. El
Frontend va después porque el Backend necesita su URL para limitar CORS.

---

## 5. Base de datos y semilla

La base de datos es SQLite (`gameshelf-api/prisma/dev.db`). No se versiona:
se crea al arrancar con las migraciones y se rellena con `prisma/seed.js`.

La semilla es repetible: usa `upsert` para usuarios y comprueba si ya existen
los videojuegos y las reseñas antes de crearlos. Se puede ejecutar varias veces
sin duplicar datos.

### Limitación de SQLite en Render gratuito

En el plan gratuito de Render el disco es efímero. Si el servicio se reinicia
o se vuelve a desplegar, el archivo `dev.db` puede perderse y la base de datos
vuelve a crearse con la semilla. Por eso SQLite sirve para esta práctica, pero
no es una persistencia de producción fiable.

Alternativa conceptual: usar PostgreSQL (Render Postgres, Neon o Supabase),
cambiar el `provider` de Prisma a `postgresql`, configurar `DATABASE_URL` con
la cadena de conexión y crear migraciones equivalentes. No se implementa en
esta fase para mantener el proyecto sencillo.

---

## 6. Git, GitHub y despliegue automático

- El repositorio Git está en la raíz del proyecto.
- El repositorio remoto es
  [github.com/Adryy23/gameshelf-fase3](https://github.com/Adryy23/gameshelf-fase3).
- La rama principal es `main` y ya está publicada.
- `.gitignore` excluye `node_modules`, `dist`, `.env`, bases de datos,
  `generated`, `target` y archivos `.zip`.
- `gameshelf-api/prisma/dev.db` no se versiona.
- Hay más de 8 commits con hitos comprensibles.

Para publicar cambios:

```powershell
git push
```

Render puede conectarse al repositorio y desplegar automáticamente cada push a
`main`. Para comprobar el autodespliegue: hacer un cambio pequeño, commit,
push y revisar **Events** y **Logs** del servicio. Para volver atrás, usar la
opción de rollback o redesplegar un commit anterior desde el panel de Render.

---

## 7. Logs e incidencia documentada

El Backend registra cada petición con este formato:

```text
POST /videojuegos -> 401 (33 ms)
```

Incidencia reproducida en local: al enviar una escritura con una clave
distinta de `API_KEY`, la API respondió `401`. El log permitió ver que la
petición llegaba correctamente y que el fallo estaba en la autenticación, no
en la ruta. La solución fue introducir en el Frontend la misma clave del
Backend.

El detalle está en [`docs/INCIDENCIA_FASE3.md`](docs/INCIDENCIA_FASE3.md).

---

## 8. Seguridad

- No se versionan `.env`, bases de datos ni `node_modules`.
- La clave de producción es distinta de la de desarrollo y no aparece en el
  repositorio, la memoria ni las capturas.
- `VITE_*` solo contiene la URL pública del Backend.
- CORS queda limitado al origen configurado en `FRONTEND_URL`.
- `x-powered-by` está desactivado.
- El cuerpo JSON tiene un límite de tamaño.
- Los errores internos no devuelven trazas al cliente.
- `x-api-key` es una protección didáctica, no un sistema de autenticación de
  producción.

---

## 9. Enlaces de entrega

> Completar las URLs de Render después de crear los servicios.

| Recurso | URL |
|---|---|
| Repositorio GitHub | `https://github.com/Adryy23/gameshelf-fase3` |
| Frontend público | `https://<frontend>.onrender.com` |
| Backend público | `https://<backend>.onrender.com` |
| Salud del Backend | `https://<backend>.onrender.com/health` |

La guía detallada está en
[`docs/DESPLIEGUE_FASE3.md`](docs/DESPLIEGUE_FASE3.md).

---

## 10. Documentación

- [README detallado del Frontend](gameshelf-frontend/README.md)
- [Guía de despliegue](docs/DESPLIEGUE_FASE3.md)
- [Incidencia de logs](docs/INCIDENCIA_FASE3.md)
- [Borrador de memoria Fase 3](docs/MEMORIA_FASE3.md)
- [Memoria PDF de la Fase 2](gameshelf-frontend/docs/memoria.pdf)

---

## 11. Qué queda preparado para el Bloque 4

La aplicación conserva la misma estructura y el mismo CRUD. En el Bloque 4 se
mejorará la interfaz con Bootstrap 5, manteniendo el Backend y el despliegue
preparados en este bloque.
