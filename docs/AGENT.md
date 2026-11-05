# AGENT.md — Contexto completo del proyecto GameShelf Fase 2

> Documento de contexto para retomar el proyecto con un agente de IA o para la defensa oral.
> Última actualización: 05/11/2026.
> Ruta raíz del proyecto ahora se encuentra en: `E:\2 DAW\Framework (PDAUF)\gameshelf-api`.

---

## 1. Resumen del proyecto

**GameShelf** es una biblioteca de videojuegos con reseñas de usuarios. Es un proyecto incremental de curso:

- **Fase 1 (Backend):** API REST con Node.js, Express, Prisma y SQLite.
- **Fase 2 (Frontend):** SPA con React 19 + Vite que consume la API real de la Fase 1.
- **Temática:** videojuegos y reseñas. No se debe cambiar la temática ni sustituir el Backend por datos simulados.
- **Objetivo de la Fase 2:** demostrar componentes, props, estado, eventos, formularios controlados, comunicación REST, manejo de errores, sesión temporal y protección de escrituras.

El proyecto se entrega como:

- Carpeta/zip con el código fuente del Frontend y el Backend actualizado.
- Memoria PDF de 4–6 páginas.
- Capturas de interfaz y de la pestaña Network.
- README y `.env.example`.
- Defensa oral de 5–10 minutos.

---

## 2. Estructura de carpetas

```text
D:\2 DAW\Framework (PDAUF)\
├── gameshelf-api\                 # Backend Fase 1 actualizado para Fase 2
│   ├── index.js                   # Servidor Express completo
│   ├── server.js                  # Servidor mínimo antiguo, no se usa
│   ├── package.json
│   ├── .env                       # LOCAL: no entregar
│   ├── .env.example               # Plantilla entregable
│   ├── .gitignore
│   ├── README.md
│   ├── prisma\
│   │   ├── schema.prisma
│   │   ├── dev.db                 # Base SQLite con datos iniciales
│   │   └── migrations\
│   ├── generated\                 # Cliente Prisma generado: no entregar
│   ├── node_modules\              # No entregar
│   └── backend\                   # Resto antiguo de una prueba con Prisma 7: NO usar ni entregar
│
├── gameshelf-frontend\            # Frontend Fase 2
│   ├── src\
│   │   ├── components\            # 11 componentes propios
│   │   ├── services\api.js        # Capa centralizada de API
│   │   ├── utils\sessionStorage.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── public\favicon.svg
│   ├── docs\
│   │   ├── capturas\              # Evidencias 01–11
│   │   ├── memoria.html           # Fuente de la memoria
│   │   ├── memoria.pdf            # Memoria final (6 páginas)
│   │   └── defensa-oral.md        # Guion y preguntas de la defensa
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── eslint.config.js
│   ├── .env                       # LOCAL: no entregar
│   ├── .env.example
│   ├── .gitignore
│   ├── README.md                  # Documentación completa del Frontend
│   ├── node_modules\              # No entregar
│   └── dist\                      # No entregar
│
├── README.md                      # Puesta en marcha y resumen de la entrega
└── docs\
    └── AGENT.md                   # Este documento
```

---

## 3. Backend

### 3.1. Stack

- Node.js + Express 5.
- Prisma 6 + SQLite.
- `cors` para CORS y preflight.
- `dotenv` para variables de entorno.
- `crypto.timingSafeEqual` para comparar la clave de edición.

### 3.2. Arranque

```powershell
cd "E:\2 DAW\Framework (PDAUF)\gameshelf-api"
npm install
npx prisma generate
npx prisma migrate deploy
npm start
```

La API escucha en `http://localhost:3000`.

### 3.3. Variables de entorno del Backend

Archivo local `.env` (no se entrega):

```env
DATABASE_URL="file:./dev.db"
PORT=3000
CORS_ORIGIN="http://localhost:5173,http://127.0.0.1:5173"
API_KEY="clave-local-de-demostracion"
```

`API_KEY` no debe aparecer en el Frontend, en `VITE_*`, en el README entregable ni en las capturas. En el entorno local actual hay una clave ficticia de demostración; consultar el `.env` local si se necesitan pruebas E2E.

### 3.4. Endpoints

| Método | Ruta | Protegido | Descripción |
|---|---|---|---|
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
x-api-key: <valor de API_KEY>
```

### 3.5. CORS y preflight

`cors` está configurado para:

- Origen `http://localhost:5173` (y `127.0.0.1` si se indica en `CORS_ORIGIN`).
- Métodos `GET, POST, PATCH, DELETE, OPTIONS`.
- Cabeceras permitidas `Content-Type` y `x-api-key`.
- `optionsSuccessStatus: 204`.
- Rechazo de orígenes no permitidos con 403.
- Peticiones sin `Origin` (curl, Postman) admitidas.

Las escrituras provocan preflight `OPTIONS` porque son cross-origin y envían `Content-Type: application/json` y `x-api-key`.

### 3.6. Validaciones y errores del Backend

- Cuerpo JSON inválido → `400`.
- Campos obligatorios vacíos o tipos incorrectos → `400`.
- Clave ausente o incorrecta → `401` con `{ "error": "Clave de edición no válida o ausente." }`.
- Videojuego o reseña inexistente → `404`.
- Correo duplicado en usuarios → `409`.
- Origen no permitido → `403`.
- Error interno → `500`.
- Ruta desconocida → `404`.
- El DELETE de un videojuego borra también sus reseñas en una transacción.

### 3.7. Datos iniciales de la base

Tras la limpieza de pruebas, la base local debe contener:

- Videojuegos: **Minecraft** (Supervivencia, PC) y **Valorant** (Shooter, PC).
- Usuarios: **Adrian** y **Ana**.
- Una reseña de Minecraft de Adrian con 5 estrellas.

Comprobar con:

```powershell
Invoke-RestMethod http://localhost:3000/videojuegos
Invoke-RestMethod http://localhost:3000/usuarios
Invoke-RestMethod http://localhost:3000/resenyas
```

---

## 4. Frontend

### 4.1. Stack y configuración

- React 19.3 + Vite 8.
- JavaScript moderno (ESM), sin TypeScript.
- CSS propio; no se usa Bootstrap.
- ESLint con reglas clásicas de hooks (`rules-of-hooks`, `exhaustive-deps`).
- Puerto de desarrollo fijo: **5173** (`strictPort: true`).
- Variable de entorno:

```env
VITE_API_URL=http://localhost:3000
```

`.env` local no se entrega. `.env.example` sí.

### 4.2. Arranque

```powershell
cd "D:\2 DAW\Framework (PDAUF)\gameshelf-frontend"
npm install
npm run dev
```

Abrir `http://localhost:5173`.

Comprobaciones:

```powershell
npm run lint
npm run build
```

Ambas deben terminar sin errores ni warnings.

### 4.3. Árbol de componentes

```text
App
├── Cabecera
│   └── ClaveEdicion
├── Aviso ×3                     # error de carga, error de acción y éxito
├── Resumen                      # datos calculados, no es componente aparte
├── Biblioteca
│   ├── VideojuegoForm           # alta y edición
│   ├── FiltrosVideojuegos
│   └── VideojuegoLista
│       └── VideojuegoCard
├── Reseñas
│   ├── ResenyaForm
│   └── ResenyaLista
│       └── ResenyaItem
└── ConfirmDialog                # confirmación de borrado
```

Hay **11 componentes propios** además de `App`: `Aviso`, `Cabecera`, `ClaveEdicion`, `ConfirmDialog`, `FiltrosVideojuegos`, `ResenyaForm`, `ResenyaItem`, `ResenyaLista`, `VideojuegoCard`, `VideojuegoForm` y `VideojuegoLista`.

### 4.4. Responsabilidad de cada componente

- `App`: fuente de verdad de los datos y de las acciones CRUD.
- `Cabecera`: marca, estado de conexión y edición de la clave.
- `ClaveEdicion`: formulario controlado para guardar/olvidar la clave en `sessionStorage`.
- `Aviso`: mensaje de error o éxito con botón de cierre.
- `ConfirmDialog`: diálogo modal de confirmación, cierre con Escape y limpieza del listener.
- `FiltrosVideojuegos`: búsqueda por nombre, filtro por género y limpieza.
- `VideojuegoForm`: formulario controlado de alta/edición.
- `VideojuegoLista`: estados de carga/error/vacío y `map` con `key={videojuego.id}`.
- `VideojuegoCard`: presentación de un videojuego, media y acciones.
- `ResenyaForm`: formulario controlado con conversión de tipos.
- `ResenyaLista`: estados y `map` con `key={resenya.id}`.
- `ResenyaItem`: presentación de una reseña y acción de borrado.

### 4.5. Estados principales de `App`

| Estado | Tipo | Para qué |
|---|---|---|
| `videojuegos` | array | Colección principal |
| `usuarios` | array | Selector de usuario en reseñas |
| `resenyas` | array | Reseñas y media |
| `cargando` | boolean | Carga inicial |
| `errorCarga` | string | Error al cargar colecciones |
| `errorAccion` | string | Error de POST/PATCH/DELETE |
| `aviso` | string | Mensaje de éxito |
| `clave` | string | Clave de edición en memoria |
| `accionEnCurso` | string | Operación en curso |
| `videojuegoEditando` | objeto/null | Modo edición |
| `confirmacion` | objeto/null | Datos del diálogo de borrado |
| `busqueda` | string | Filtro por nombre |
| `genero` | string | Filtro por género |

Los formularios tienen estado local: `VideojuegoForm` guarda `{ nombre, genero, plataforma }` y `ResenyaForm` guarda `{ videojuegoId, usuarioId, puntuacion, comentario }`.

Todas las actualizaciones de arrays/objetos son inmutables:

```js
setVideojuegos((actuales) => [...actuales, nuevo])
setVideojuegos((actuales) => actuales.map((j) => (j.id === id ? actualizado : j)))
setVideojuegos((actuales) => actuales.filter((j) => j.id !== id))
```

### 4.6. Carga inicial y `useEffect`

```js
const cargarDatos = useCallback(async () => {
  // Promise.allSettled de videojuegos, usuarios y reseñas
}, [])

useEffect(() => {
  cargarDatos()
}, [cargarDatos])
```

- `useEffect` está justificado porque la carga de red es un efecto secundario externo al render.
- `cargarDatos` se envuelve en `useCallback` con dependencias vacías para que su identidad sea estable.
- `useEffect` depende de `cargarDatos`; al ser estable, no se provoca un bucle de peticiones.
- `Promise.allSettled` permite que un fallo parcial no impida mostrar las colecciones que sí hayan llegado.
- En desarrollo, `React.StrictMode` ejecuta el efecto dos veces y se ven GET duplicados en Network. Es comportamiento esperado de React 19 en desarrollo; en producción no ocurre.

También hay un `useEffect` justificado en `ConfirmDialog` para escuchar `Escape` y limpiar el listener al desmontar:

```js
useEffect(() => {
  // addEventListener('keydown', ...)
  return () => document.removeEventListener('keydown', ...)
}, [abierto, procesando, onCancelar])
```

### 4.7. Capa de servicios

`src/services/api.js` es el único punto de acceso HTTP:

- Exporta `API_URL` calculada desde `VITE_API_URL` (con fallback a `http://localhost:3000`) y sin barra final.
- Exporta `ApiError` con `status`.
- `peticion()` centraliza `fetch`, cabeceras, JSON, errores y mensajes.
- No envía `Content-Type` en GET.
- Envía `Content-Type: application/json` y `x-api-key` en escrituras.
- `obtenerMensajeError()` traduce 401 y errores de red a mensajes comprensibles.
- Funciones: `listarVideojuegos`, `listarUsuarios`, `listarResenyas`, `crearVideojuego`, `actualizarVideojuego`, `eliminarVideojuego`, `crearUsuario`, `crearResenya`, `eliminarResenya`.

### 4.8. Formularios controlados

`VideojuegoForm`:

- `value` + `onChange` en nombre, género y plataforma.
- `onSubmit` con `preventDefault()`.
- `trim()` y validación antes de enviar.
- Al crear con éxito, limpia el formulario.
- Al editar, se monta con `key={editar-id}` y rellena los valores actuales.

`ResenyaForm`:

- `<select>` devuelve strings; se convierten con `Number()` antes de enviar.
- Valida enteros, rango 1–5 y comentario no vacío.
- Contador de 500 caracteres.
- Se deshabilita si no hay videojuegos o usuarios.
- Se limpia tras publicar correctamente.

### 4.9. Errores, carga y estados vacíos

- Carga inicial: spinner y texto en las listas, estado «Conectando con la API…» en cabecera.
- Error de carga con datos: se mantiene la interfaz y se muestra un aviso; no se borran los datos existentes.
- Error de carga sin datos: mensaje dentro de la lista con indicación de recargar.
- Error de acción: aviso `role="alert"` sin desmontar la pantalla.
- 401: mensaje específico sobre clave incorrecta o ausente.
- Error de red: mensaje que pide comprobar que el Backend está en marcha.
- Lista vacía: mensaje distinto si hay filtros o si la biblioteca está vacía.
- Sin reseñas: mensaje para publicar la primera.
- Sin puntuación: se muestra `—`.

### 4.10. `sessionStorage`

`src/utils/sessionStorage.js`:

- Clave: `gameshelf.claveEdicion`.
- Lee y guarda con `try/catch` para navegadores que bloquean el almacenamiento.
- Se guarda solo la clave de edición, nunca otros datos sensibles.
- Al cerrar la pestaña, la clave desaparece.
- Se puede olvidar manualmente con el botón «Olvidar».
- La clave no se escribe en el código ni en `.env` del Frontend.

---

## 5. Seguridad y limitaciones

- La autenticación es una **clave compartida** (`x-api-key`), adecuada para el ejercicio, no para producción.
- Cualquier valor incluido en el bundle de Vite (`VITE_*`) es público. Por eso `VITE_API_URL` solo contiene la URL.
- La clave real vive en el `.env` del Backend, que no se entrega.
- `sessionStorage` es visible desde DevTools; sirve para no persistirla entre pestañas/cierres, no para ocultarla de la persona usuaria.
- CORS limita qué orígenes pueden llamar desde un navegador, pero no es autenticación ni protege frente a clientes HTTP directos.
- En producción harían falta: HTTPS, autenticación real (sesión/JWT), cookies `HttpOnly`/`SameSite`, rate limiting, roles, rotación de claves y validación en servidor.
- Las capturas 09/10 tienen la clave enmascarada.
- No se debe incluir `.env`, `node_modules`, `dist` ni `generated` en la entrega.

---

## 6. Requisitos R1–R22 del enunciado y cobertura

Enunciado: `C:\Users\Tarde\Downloads\Proyecto Incremental Fase 2.docx.pdf`.

| Requisito | Cobertura en el proyecto |
|---|---|
| R1. React + Vite y puerto fijado | Vite con `strictPort` y puerto 5173 |
| R2. Conexión real y CORS con preflight | API real, `cors`, `OPTIONS` 204, `x-api-key` permitida |
| R3. `VITE_API_URL` | `.env.example`, `services/api.js` |
| R4. Componentes + `services/` | 11 componentes y capa `services/api.js` |
| R5. ≥3 componentes propios con props | 11 componentes, todos reciben props |
| R6. `useState` sin mutar | Spread, `map`, `filter`; estado local en formularios |
| R7. `useEffect` justificado | Carga inicial + listener de Escape |
| R8. `map` con key estable | `key={videojuego.id}` y `key={resenya.id}` |
| R9. Carga, error y vacío | Estados en listas, avisos y spinner |
| R10. Formulario controlado y tipos | Formularios con `value/onChange`, `Number()` |
| R11. Eventos | `onSubmit`, `onChange`, `onClick` |
| R12. GET real | GET de videojuegos, usuarios y reseñas |
| R13. POST desde interfaz | Crear videojuego y publicar reseña |
| R14. PATCH/PUT | Editar videojuego (PATCH) |
| R15. DELETE | Eliminar videojuego y reseña |
| R16. Actualización visible | Actualizaciones inmutables del estado y avisos |
| R17. Fallos sin perder interfaz | Avisos de error, datos conservados, lista no se desmonta |
| R18. Operaciones protegidas | Cabecera `x-api-key` en el servicio |
| R19. `sessionStorage` | Clave temporal `gameshelf.claveEdicion` |
| R20. Sin secretos reales | Solo URL en `VITE_*`; `.env` fuera de entrega |
| R21. CSS legible | CSS propio en `App.css` e `index.css` |
| R22. `<label>` y HTML semántico | `label htmlFor`, `header`, `main`, `section`, `article`, `ul`, `footer` |

---

## 7. Evidencias y capturas

Carpeta: `D:\2 DAW\Framework (PDAUF)\gameshelf-frontend\docs\capturas\`.

| Archivo | Contenido |
|---|---|
| `01-inicio.png` | Interfaz inicial con datos reales y modo lectura |
| `02-error-401.png` | Error 401 tras intentar crear con clave incorrecta |
| `03-post-201.png` | POST correcto y aviso de videojuego añadido |
| `04-patch-200.png` | PATCH de plataforma y aviso de actualización |
| `05-confirmar-delete.png` | Diálogo de confirmación de borrado |
| `06-delete-200.png` | Videojuego eliminado y UI actualizada |
| `07-resena-post.png` | Reseña publicada y media actualizada |
| `08-error-red.png` | Error de red sin perder los datos de la interfaz |
| `09-network-post-201.png` | Network: POST protegido con 201 Created y cabecera `x-api-key` (clave oculta) |
| `10-network-error-401.png` | Network: POST con 401 Unauthorized y cabecera `x-api-key` (clave oculta) |
| `11-network-401-response.png` | Network: respuesta JSON del 401 |

Las capturas 09 y 10 se tomaron con DevTools separado y la clave enmascarada. Evidencias temporales de trabajo en `C:\Users\Tarde\AppData\Local\Temp\opencode\`.

---

## 8. Pruebas realizadas

### 8.1. Backend

Script temporal: `C:\Users\Tarde\AppData\Local\Temp\opencode\gameshelf-api-test.mjs`.

Resultado: **16/16 comprobaciones correctas**.

Incluye:

- GET de videojuegos.
- OPTIONS 204.
- 401 sin clave y con clave incorrecta.
- POST 201.
- PATCH 200.
- DELETE 200.
- POST/DELETE de reseña.
- CORS 403 con origen no permitido.

### 8.2. Frontend E2E

Script temporal: `C:\Users\Tarde\AppData\Local\Temp\opencode\gameshelf-e2e\e2e.mjs`.

Comprobado:

- Carga de GETs reales.
- 401 gestionado sin perder la interfaz.
- POST 201 desde el formulario.
- PATCH 200 de plataforma.
- DELETE 200 con confirmación.
- POST y DELETE de reseña.
- Error de red con `context.setOffline(true)` conservando las tarjetas.
- Filtro por nombre.
- Sin errores de JavaScript no controlados; solo errores de red/401 esperados en consola.

### 8.3. Lint y build

```powershell
cd "D:\2 DAW\Framework (PDAUF)\gameshelf-frontend"
npm run lint
npm run build
```

Ambos pasan sin errores ni warnings.

---

## 9. Estado actual

### Completado

- Backend actualizado: CORS, preflight, API key, validaciones, CRUD principal, reseñas y usuarios.
- Frontend completo: 11 componentes, servicios, estilos, formularios, filtros, errores y sesión.
- Capturas de interfaz 01–08.
- Evidencias Network 09–11, con la clave enmascarada.
- Backend y Frontend probados manualmente y con scripts.
- Servidores de desarrollo en marcha en 3000 y 5173.
- Base de datos limpia con Minecraft, Valorant, Adrian, Ana y una reseña.
- `README.md` raíz y `gameshelf-frontend/README.md` con puesta en marcha y cobertura R1–R22.
- `gameshelf-frontend/docs/memoria.html` y `memoria.pdf`: 6 páginas y los 11 apartados exigidos.
- `gameshelf-frontend/docs/defensa-oral.md`: guion, preguntas probables y cambios en vivo.
- `.gitignore` raíz y repositorio Git con commits por puntos de control.
- Script de entrega preparado para excluir dependencias, entornos y material obsoleto.

### Pendiente antes de entregar

1. Completar el nombre del autor en la portada de la memoria y en los README.
2. Renombrar el zip final al formato `Apellido1_Apellido2_Nombre_Fase2.zip`.
3. Opcional: revisar las vulnerabilidades de `npm audit` del Backend.

### Estructura de la memoria exigida

1. Nombre y finalidad del proyecto.
2. Esquema Backend ↔ Frontend.
3. Árbol de componentes y función de cada uno.
4. Estados principales, dónde viven y por qué.
5. Carga inicial y dependencias del `useEffect`.
6. Tabla de acciones de interfaz y endpoints.
7. Explicación de un formulario controlado.
8. Gestión de carga y errores.
9. `sessionStorage`, servicio protegido y límites de seguridad.
10. Problema técnico encontrado y resolución con evidencia.
11. Qué queda preparado para el Bloque 3.

---

## 10. Problemas conocidos / notas

- **React StrictMode duplica GETs en desarrollo.** Es normal. No es un fallo de la aplicación ni ocurre en producción.
- **DevTools separado:** la tabla de Network puede ocultar columnas si el panel es estrecho; las capturas 09/10 muestran el detalle Headers con 201/401.
- **npm audit del Backend:** hay 1 vulnerabilidad moderada y 4 altas en dependencias; no bloquean la práctica y no se han corregido todavía.
- **`gameshelf-api/server.js`** es un servidor mínimo antiguo. El punto de entrada real es `index.js` (`npm start`).
- **`gameshelf-api/backend/`** es una prueba antigua con Prisma 7, no se usa. Excluir de la entrega.
- **No hay tests automatizados en `package.json`.** Las pruebas se hicieron con scripts externos de Playwright y Node; no es obligatorio incluirlos.
- **El nombre del autor no se conoce.** Los documentos deben usar un placeholder o el usuario debe completarlo antes de entregar.
- **Clave local:** no debe copiarse a README, memoria, capturas ni `.env.example`. Consultar `gameshelf-api/.env` solo en local.

---

## 11. Convenciones para futuras modificaciones

- Mantener la temática GameShelf y el Backend real. No introducir mocks.
- Mantener español en la interfaz y en los mensajes de error.
- No cambiar el diseño oscuro ni introducir Bootstrap.
- Mantener el puerto 5173 y `strictPort`.
- No poner secretos en `VITE_*`.
- No exponer la clave en documentación ni capturas.
- Usar actualizaciones inmutables de estado.
- Mantener `key={id}` en listas.
- Mantener el servicio centralizado `services/api.js`.
- Ejecutar `npm run lint` y `npm run build` después de cada cambio.
- Probar siempre 401, error de red y actualización visual.
- Actualizar este AGENT.md si cambia la arquitectura, los endpoints o el estado de las tareas.

---

## 12. Enlaces rápidos

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000`
- Capturas: `D:\2 DAW\Framework (PDAUF)\gameshelf-frontend\docs\capturas`
- Enunciado: `C:\Users\Tarde\Downloads\Proyecto Incremental Fase 2.docx.pdf`
- Script backend pruebas: `C:\Users\Tarde\AppData\Local\Temp\opencode\gameshelf-api-test.mjs`
- Script E2E: `C:\Users\Tarde\AppData\Local\Temp\opencode\gameshelf-e2e\e2e.mjs`
