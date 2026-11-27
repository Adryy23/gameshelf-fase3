# Memoria Fase 3 — Despliegue de GameShelf

**Autor:** Adrián Botonero
**Asignatura:** Programación de Aplicaciones utilizando Frameworks (PDAUF)
**Ciclo:** Desarrollo de Aplicaciones Web
**Centro:** IES Julio Verne (Bargas, Toledo)
**Curso:** 2026–2027
**Fase:** Bloque 3 — Git + GitHub + Render
**Repositorio:** https://github.com/Adryy23/gameshelf-fase3

> Borrador de trabajo. Antes de entregar hay que sustituir las URLs entre
> `<...>` y añadir las capturas indicadas.

---

## 1. Arquitectura local y desplegada

GameShelf mantiene la misma arquitectura de las fases anteriores:

```text
Navegador
   |
   | HTTPS
   v
Frontend React + Vite (Static Site)
   |
   | fetch / VITE_API_URL
   v
Backend Express + Prisma (Web Service)
   |
   | SQLite (dev.db)
   v
Base de datos
```

En local el Frontend se sirve con Vite en `http://localhost:5173` y el Backend
escucha en `http://localhost:3000`. En producción, el Frontend es un Static
Site y el Backend un Web Service; ambos se comunican por HTTPS y la URL del
Backend se configura en `VITE_API_URL`.

La aplicación no usa mocks. Las lecturas y escrituras se hacen contra la API
real, y las operaciones de escritura siguen protegidas con la cabecera
`x-api-key`.

---

## 2. Papel de Git, GitHub y Render

- **Git** controla la evolución del proyecto en local. Permite separar los
  cambios en commits comprensibles y volver a una versión anterior.
- **GitHub** aloja el repositorio remoto. Render se conecta a él para construir
  y desplegar la aplicación.
- **Render** ejecuta el Backend como Web Service y publica el Frontend como
  Static Site. Cada push a la rama `main` puede lanzar un nuevo despliegue.

El repositorio tiene una sola raíz Git, sin repositorios anidados, y la rama
principal se llama `main`. Está publicado en
[github.com/Adryy23/gameshelf-fase3](https://github.com/Adryy23/gameshelf-fase3).

---

## 3. Estructura del repositorio

```text
<proyecto>/
├── gameshelf-api/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── seed.js
│   │   ├── migrations/
│   │   └── dev.db              (no se versiona)
│   ├── .env.example
│   ├── index.js
│   └── package.json
├── gameshelf-frontend/
│   ├── src/
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── docs/
│   ├── DESPLIEGUE_FASE3.md
│   ├── INCIDENCIA_FASE3.md
│   └── MEMORIA_FASE3.md
├── render.yaml                 Blueprint de Render
├── .gitignore
├── .node-version
└── README.md
```

La separación entre Backend y Frontend se mantiene desde la Fase 1 y la Fase 2.
No se ha creado un proyecto nuevo: se ha continuado el mismo.

---

## 4. Explicación del `.gitignore`

El `.gitignore` de la raíz excluye:

- `node_modules/`: dependencias instaladas, que se regeneran con `npm install`.
- `dist/`: resultado del build de Vite.
- `.env` y `.env.*`: secretos y configuración local. Solo se entrega
  `.env.example`.
- `*.db`, `*.sqlite` y archivos temporales de SQLite: la base de datos local no
  se versiona.
- `generated/`, `target/` y archivos `.zip`: artefactos que no forman parte del
  código fuente.
- `gameshelf-api/backend/`: prueba antigua que no forma parte del proyecto.

También hay `.gitignore` dentro de cada subproyecto para sus dependencias y
variables de entorno.

---

## 5. Variables necesarias

| Variable | Función | Configuración |
|---|---|---|
| `NODE_ENV` | Distingue desarrollo y producción | `.env` local / Render |
| `DATABASE_URL` | Ruta de SQLite | `.env` local / Render |
| `PORT` | Puerto del servidor | `.env` local / Render |
| `FRONTEND_URL` | Origen permitido por CORS | `.env` local / Render |
| `API_KEY` | Clave de escritura | `.env` local / Render |
| `VITE_API_URL` | URL pública del Backend | `.env` local / Render |

`FRONTEND_URL` y `VITE_API_URL` se escriben sin barra final. La razón es que
CORS compara el origen exacto: `https://ejemplo.onrender.com` no es lo mismo
que `https://ejemplo.onrender.com/`.

En producción se usa una `API_KEY` distinta de la local. Ningún valor secreto
aparece en el repositorio, en esta memoria ni en las capturas.

---

## 6. Configuración del Web Service

| Ajuste | Valor |
|---|---|
| Servicio | Web Service |
| Root Directory | `gameshelf-api` |
| Runtime | Node |
| Build Command | `npm install && npx prisma generate` |
| Start Command | `npm run start:prod` |
| Health Check Path | `/health` |
| Plan | Free |

Variables:

```text
NODE_VERSION=22
NODE_ENV=production
DATABASE_URL=file:./dev.db
API_KEY=<clave-segura>
FRONTEND_URL=https://<frontend>.onrender.com
```

El build ejecuta `npx prisma generate` de forma explícita para crear el cliente
de Prisma. No se usa `postinstall` porque, en una instalación limpia sin `.env`,
podría fallar antes de configurar las variables. `npm run start:prod` ejecuta
las migraciones, la semilla y el servidor.

La ruta `/health` permite comprobar que el servicio y la base de datos
responden. Render la usa como health check.

El repositorio incluye un Blueprint `render.yaml` que define el Web Service y el
Static Site. Al aplicar el Blueprint, Render crea los dos servicios con estos
comandos, variables y URLs cruzadas. `API_KEY` se pide en el panel y no se
guarda en el repositorio. Si el Blueprint falla, la configuración manual de las
secciones 6 y 7 produce el mismo resultado.

---

## 7. Configuración del Static Site

| Ajuste | Valor |
|---|---|
| Servicio | Static Site |
| Root Directory | `gameshelf-frontend` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |
| Plan | Free |

Variable:

```text
NODE_VERSION=22
VITE_API_URL=https://<backend>.onrender.com
```

Vite incrusta esta variable en el JavaScript final. Por eso, si cambia la URL
del Backend, no basta con recargar: hay que volver a construir y desplegar el
Frontend.

---

## 8. Conexión entre Frontend y Backend

El orden de despliegue es:

1. Backend, para obtener su URL pública.
2. Frontend, construido con `VITE_API_URL` apuntando al Backend.
3. Backend de nuevo, actualizando `FRONTEND_URL` con la URL del Frontend.

El Backend va primero porque el Frontend necesita su URL en el build. El
Frontend va después porque el Backend necesita su origen para CORS. El segundo
deploy del Backend cierra el círculo.

Si el Frontend carga pero las peticiones fallan, las causas más habituales son
una `FRONTEND_URL` mal escrita o un `VITE_API_URL` que no se ha reconstruido.

---

## 9. Medidas de seguridad

- Secretos fuera del repositorio: `.env` está ignorado y solo se versionan los
  `.env.example`.
- `API_KEY` distinta en local y producción.
- `VITE_*` solo contiene la URL pública, nunca la clave.
- CORS limitado al origen indicado en `FRONTEND_URL`.
- `x-powered-by` desactivado.
- Límite de tamaño para el cuerpo JSON.
- Errores internos con mensaje genérico; las trazas quedan en los logs del
  servidor.
- Log de peticiones sin cabeceras ni cuerpos, para no exponer la clave.
- `x-api-key` es una protección didáctica, no autenticación de producción.

---

## 10. Creación de la base de datos en producción

La base de datos se crea al arrancar el Web Service:

```text
prisma migrate deploy  -> aplica las migraciones y crea dev.db si no existe
node prisma/seed.js    -> inserta usuarios, videojuegos y reseñas de ejemplo
node index.js          -> arranca la API
```

La semilla es repetible: los usuarios se insertan con `upsert` y los
videojuegos y reseñas se comprueban antes de crearse. Ejecutarla dos veces no
duplica los datos.

---

## 11. Prueba de despliegue automático y rollback

Procedimiento previsto:

1. Hacer un cambio pequeño y visible.
2. Crear un commit y hacer push a `main`.
3. Comprobar en Render **Events** que se ha iniciado un nuevo deploy.
4. Revisar **Logs** y verificar el cambio en la URL pública.
5. Probar el rollback desde el panel de Render y comprobar que vuelve la
   versión anterior.

> Pendiente de completar con las capturas reales de Render.

---

## 12. Incidencia diagnosticada mediante logs

Durante las pruebas se reprodujo un `401` al intentar guardar un videojuego.
El log del Backend mostró:

```text
POST /videojuegos -> 401 (33 ms)
```

La petición llegaba a la ruta correcta, así que el problema no era el endpoint:
la cabecera `x-api-key` no coincidía con la `API_KEY` del servidor. La solución
fue introducir la misma clave en la interfaz y comprobar que el log pasaba a
`201`.

La evidencia completa está en `docs/INCIDENCIA_FASE3.md`. En Render, esta
información se consulta en **Logs**.

---

## 13. Limitación de SQLite y arranque en frío

Render Free usa un sistema de archivos efímero. Si el servicio se reinicia o
se redespliega, `dev.db` puede perderse. La aplicación vuelve a crearse con las
migraciones y la semilla, pero los datos creados por los usuarios desaparecen.
Por eso SQLite no es una persistencia de producción fiable en el plan gratuito.

La alternativa conceptual es PostgreSQL: cambiar el `provider` de Prisma,
configurar `DATABASE_URL` con la cadena de conexión y crear las migraciones
correspondientes. Render Postgres, Neon o Supabase ofrecen bases de datos
gestionadas.

Además, el plan gratuito puede apagar el servicio por inactividad. La primera
petición puede tardar hasta un minuto en despertar el Backend (arranque en
frío). En la defensa hay que abrir la aplicación con el Backend ya despierto.

---

## 14. Qué queda preparado para el Bloque 4

El proyecto conserva la misma estructura, el CRUD completo y el despliegue
preparado. En el Bloque 4 se mejorará la interfaz con Bootstrap 5 sin cambiar
la API ni el modelo de datos.

## 15. Uso de IA

Se ha utilizado IA como apoyo para revisar la configuración de despliegue,
ordenar la documentación y detectar errores de CORS y de variables de entorno.
Todo el código y las configuraciones entregadas se han revisado y se explican
en esta memoria y en la defensa.
