# Guía de despliegue — Fase 3

Esta guía explica cómo pasar GameShelf de localhost a GitHub y Render. Está
pensada para seguirla en orden y entender qué hace cada paso.

> **Atajo:** el repositorio incluye `render.yaml`. En Render puedes usar
> **New +** → **Blueprint** para crear los dos servicios automáticamente. La
> sección 10 lo explica. Las secciones 3 y 4 son la alternativa manual y sirven
> para entender cada ajuste.

---

## 1. Comprobar el proyecto en local

Antes de desplegar, las dos partes deben funcionar:

```powershell
# Backend
cd gameshelf-api
npm install
npx prisma migrate deploy
npm run db:seed
npm start

# En otra terminal, Frontend
cd gameshelf-frontend
npm install
npm run dev
```

Comprobaciones:

- `http://localhost:3000/health` responde `{"status":"ok",...}`.
- `http://localhost:5173` muestra los videojuegos.
- Se puede crear y borrar un videojuego introduciendo la clave.

Si algo falla en local, no se despliega: primero se arregla.

---

## 2. Git y GitHub

El repositorio ya está publicado en
[github.com/Adryy23/gameshelf-fase3](https://github.com/Adryy23/gameshelf-fase3)
con la rama `main`. Comprobar el remoto y la rama:

```powershell
git remote -v
git status -sb
```

Para subir cambios en el futuro:

```powershell
git add .
git commit -m "descripción del cambio"
git push
```

Comprobar que no se han subido secretos:

```powershell
git ls-files | Select-String -Pattern '\.env$|\.db$|node_modules'
```

No debe devolver nada. Si aparece un `.env` o una base de datos, hay que
sacarla del índice con `git rm --cached` y añadirla al `.gitignore`.

Si algún día hubiera que recrear el repositorio desde cero, se crearía vacío en
GitHub y se conectaría con:

```powershell
git remote add origin https://github.com/<usuario>/<repositorio>.git
git push -u origin main
```

---

## 3. Backend en Render

Crear un **Web Service** conectado al repositorio.

| Ajuste | Valor |
|---|---|
| Name | `gameshelf-api` |
| Root Directory | `gameshelf-api` |
| Runtime | Node |
| Build Command | `npm install && npx prisma generate` |
| Start Command | `npm run start:prod` |
| Health Check Path | `/health` |
| Plan | Free |

El build instala las dependencias y genera el cliente de Prisma de forma
explícita. No se usa `postinstall` porque en una instalación limpia sin `.env`
podría fallar antes de tener las variables configuradas. `npm run start:prod`
aplica las migraciones, ejecuta la semilla y arranca Express.

### Variables del Backend

En **Environment** del servicio:

| Variable | Valor |
|---|---|
| `NODE_VERSION` | `22` |
| `NODE_ENV` | `production` |
| `DATABASE_URL` | `file:./dev.db` |
| `API_KEY` | Una clave larga y distinta de la de local |
| `FRONTEND_URL` | La URL pública del Frontend, sin barra final |

`FRONTEND_URL` se puede dejar vacía al crear el Backend; la API arrancará,
pero CORS no permitirá al Frontend hasta que se configure. Es mejor crear
primero el Backend para tener su URL y después el Frontend.

Cuando el servicio esté desplegado, abrir:

```text
https://<backend>.onrender.com/health
```

Debe responder con `status: ok`. Si no responde, revisar **Logs**.

---

## 4. Frontend en Render

Crear un **Static Site** conectado al mismo repositorio.

| Ajuste | Valor |
|---|---|
| Name | `gameshelf-frontend` |
| Root Directory | `gameshelf-frontend` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |
| Plan | Free |

### Variable del Frontend

| Variable | Valor |
|---|---|
| `NODE_VERSION` | `22` |
| `VITE_API_URL` | `https://<backend>.onrender.com` |

Vite incrusta `VITE_API_URL` en el JavaScript del build. Si se cambia esa
variable, hay que lanzar un nuevo deploy del Static Site; no basta con
recargar la página.

Cuando termine el deploy, abrir la URL del Frontend y probar el CRUD. Si la
interfaz carga pero las peticiones fallan por CORS, revisar que `FRONTEND_URL`
del Backend sea exactamente la URL del Frontend, sin barra final.

---

## 5. Orden correcto y por qué

1. Backend: obtenemos `https://<backend>.onrender.com`.
2. Frontend: lo construimos con `VITE_API_URL` apuntando al Backend.
3. Backend: copiamos `https://<frontend>.onrender.com` en `FRONTEND_URL` y
   redesplegamos.

El Backend va primero porque el Frontend necesita su URL en el momento del
build. El Frontend va después porque el Backend necesita su URL para CORS. Por
eso el Backend se configura en dos pasos.

---

## 6. Base de datos y semilla

El comando `npm run start:prod` hace:

```text
prisma migrate deploy  -> crea/actualiza prisma/dev.db
node prisma/seed.js    -> inserts repetibles
node index.js          -> arranca la API
```

La semilla se puede ejecutar varias veces sin duplicar datos:

```powershell
npm run db:seed
```

### Limitación importante de SQLite

En Render Free el sistema de archivos es efímero. Al reiniciar o redesplegar,
`dev.db` puede desaparecer. La aplicación volverá a crear la base de datos y
aplicará la semilla, pero los datos creados por los usuarios se perderán.

Para una persistencia real habría que usar PostgreSQL:

- Crear una base de datos PostgreSQL en Render, Neon o Supabase.
- Cambiar en `prisma/schema.prisma` el `provider` a `postgresql`.
- Configurar `DATABASE_URL` con la URL de conexión.
- Crear y aplicar las migraciones correspondientes.

No se implementa en esta fase para no complicar el proyecto.

---

## 7. Autodespliegue y rollback

Render despliega automáticamente cuando se hace push a la rama conectada
(`main`). Para demostrarlo:

1. Hacer un cambio pequeño y visible, por ejemplo un texto del README.
2. `git add`, `git commit` y `git push`.
3. Abrir **Events** del servicio y comprobar que empieza un nuevo deploy.
4. Revisar **Logs** y comprobar el cambio en la URL pública.

Para volver a una versión anterior, usar **Rollback** o **Deploy previous
commit** desde el panel de Render. El rollback también genera un evento y un
nuevo deploy.

> El autodespliegue y el rollback hay que demostrarlos con la cuenta real de
> Render; desde el repositorio local solo se puede dejar preparado el código.

---

## 8. Logs e incidencias

Render muestra los `console.log` del Backend en **Logs**. Cada petición deja
una línea como:

```text
POST /videojuegos -> 401 (33 ms)
```

Si aparece un `500`, el log del servidor tendrá el detalle técnico, pero el
cliente solo recibe `Error interno del servidor`. Eso evita exponer trazas.

Incidencias típicas:

| Síntoma | Causa probable | Solución |
|---|---|---|
| El Frontend no carga datos y el navegador muestra CORS | `FRONTEND_URL` no coincide con la URL del Frontend | Corregir la variable y redesplegar el Backend |
| `401` al guardar | La clave escrita en la interfaz no coincide con `API_KEY` | Usar la misma clave |
| `500` al arrancar | Falta `DATABASE_URL` o `API_KEY` | Revisar Environment y Logs |
| El Frontend llama a localhost | Falta `VITE_API_URL` o no se ha reconstruido | Configurar la variable y hacer nuevo deploy |
| La API tarda en responder | Arranque en frío del plan Free | Esperar y recargar |

La incidencia concreta documentada está en
[`INCIDENCIA_FASE3.md`](INCIDENCIA_FASE3.md).

---

## 9. Checklist final

- [ ] Backend y Frontend funcionan en local.
- [ ] Repositorio en GitHub con rama `main`.
- [ ] `.env`, `node_modules`, `dist` y bases de datos fuera del repositorio.
- [ ] Backend desplegado y `/health` responde.
- [ ] Frontend desplegado y carga datos reales.
- [ ] `FRONTEND_URL` y `VITE_API_URL` apuntan a las URLs HTTPS correctas.
- [ ] CRUD completo probado desde la URL pública.
- [ ] Logs revisados y una incidencia documentada.
- [ ] Autodespliegue y rollback probados en Render.
- [ ] README y memoria actualizados.
- [ ] Limitación de SQLite explicada.
- [ ] Proyecto conservado para el Bloque 4.

---

## 10. Alternativa rápida: Blueprint `render.yaml`

El archivo `render.yaml` de la raíz define los dos servicios y sus variables.
Render lo lee y crea la infraestructura sin configurar cada campo a mano.

1. Entrar en Render y elegir **New +** → **Blueprint**.
2. Conectar el repositorio `Adryy23/gameshelf-fase3`.
3. Seleccionar la rama `main`.
4. Revisar los servicios `gameshelf-api` y `gameshelf-frontend`.
5. Cuando Render pida `API_KEY`, escribir una clave larga y distinta de la
   local. No se guarda en Git.
6. Aplicar el Blueprint y esperar a que terminen los dos deploys.

El Blueprint configura:

- Backend: Root `gameshelf-api`, build `npm install && npx prisma generate`,
  arranque `npm run start:prod`, health check `/health` y plan Free.
- Frontend: Root `gameshelf-frontend`, build `npm install && npm run build`,
  publicación en `dist`, Node 22 y `VITE_API_URL`.
- `FRONTEND_URL` y `VITE_API_URL` se rellenan automáticamente con las URLs de
  los servicios creados.
- `DATABASE_URL=file:./dev.db` y `NODE_ENV=production`.

Si el Blueprint falla, se pueden crear los servicios a mano siguiendo las
secciones 3 y 4. El resultado debe ser el mismo.

Después del despliegue hay que comprobar `/health`, probar el CRUD desde la URL
pública y hacer las capturas. El Blueprint no sustituye esas pruebas.
