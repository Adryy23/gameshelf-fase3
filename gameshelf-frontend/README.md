# GameShelf · Frontend Fase 2

Aplicación web de biblioteca de videojuegos y reseñas construida con **React + Vite** que consume la API real de la Fase 1 (**Express + Prisma + SQLite**).

> Proyecto incremental de curso · Fase 2 (Bloque 2: Frontend).
> Autor: **Adrián Botonero**.

---

## 1. Qué incluye

- Listado real de videojuegos, usuarios y reseñas obtenidos de la API.
- Alta, edición y borrado de videojuegos.
- Publicación y borrado de reseñas.
- Filtros por nombre y género.
- Formularios controlados con validación y conversión de tipos.
- Estados de carga, error y ausencia de datos.
- Tratamiento de errores HTTP (401, 400, 404, 500) y fallos de red.
- Protección de escrituras mediante la cabecera `x-api-key`.
- Clave de edición temporal guardada únicamente en `sessionStorage`.
- Estilos propios, tema oscuro y HTML semántico.

La aplicación **no usa mocks**: todas las lecturas y escrituras se hacen contra el Backend.

---

## 2. Stack

- React 19 + Vite 8.
- JavaScript moderno (ESM).
- CSS propio, sin Bootstrap.
- ESLint con reglas de hooks.
- Backend: Node.js, Express 5, Prisma 6 y SQLite.

---

## 3. Puesta en marcha

### 3.1. Backend

```powershell
cd "..\gameshelf-api"
npm install
npx prisma generate
npx prisma migrate deploy
npm start
```

La API debe quedar disponible en `http://localhost:3000`.

Crea el `.env` del Backend a partir de `.env.example` y define una clave local:

```env
DATABASE_URL="file:./dev.db"
PORT=3000
CORS_ORIGIN="http://localhost:5173,http://127.0.0.1:5173"
API_KEY="tu-clave-local"
```

> El `.env` real no se incluye en la entrega. La clave debe coincidir con la que se introduzca en la interfaz.

### 3.2. Frontend

```powershell
cd "..\gameshelf-frontend"
npm install
Copy-Item .env.example .env
npm run dev
```

Abrir `http://localhost:5173`.

El puerto está fijado en `vite.config.js` con `port: 5173` y `strictPort: true`.

Contenido de `.env.example`:

```env
VITE_API_URL=http://localhost:3000
```

`VITE_API_URL` solo contiene la URL pública de la API. **No hay secretos en variables `VITE_*`.**

### 3.3. Uso de la clave

1. Arrancar Backend y Frontend.
2. Escribir en «Clave de edición» el mismo valor de `API_KEY` del Backend.
3. Pulsar **Guardar**.
4. Ya se pueden crear, editar y eliminar datos.
5. **Olvidar** elimina la clave de la pestaña actual.

La clave se guarda en `sessionStorage` con la clave `gameshelf.claveEdicion`.

---

## 4. Estructura del Frontend

```text
gameshelf-frontend/
├── docs/
│   └── memoria.pdf                # Memoria de la Fase 2
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Aviso.jsx
│   │   ├── Cabecera.jsx
│   │   ├── ClaveEdicion.jsx
│   │   ├── ConfirmDialog.jsx
│   │   ├── FiltrosVideojuegos.jsx
│   │   ├── ResenyaForm.jsx
│   │   ├── ResenyaLista.jsx
│   │   ├── VideojuegoForm.jsx
│   │   └── VideojuegoLista.jsx
│   ├── services/
│   │   └── api.js                 # Capa única de acceso HTTP
│   ├── utils/
│   │   └── sessionStorage.js
│   ├── App.jsx                    # Estado principal y composición
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
└── vite.config.js
```

---

## 5. Arquitectura de datos

`App.jsx` es la fuente de verdad de las colecciones y de las acciones:

- `videojuegos`, `usuarios`, `resenyas`.
- `cargando`, `errorCarga`, `errorAccion`, `aviso`.
- `clave`, `accionEnCurso`, `recarga`.
- `videojuegoEditando`, `confirmacion`.
- `busqueda`, `genero`.

Las listas se actualizan de forma inmutable:

```js
setVideojuegos((actuales) => [...actuales, nuevo])
setVideojuegos((actuales) => actuales.map((j) => (j.id === id ? actualizado : j)))
setVideojuegos((actuales) => actuales.filter((j) => j.id !== id))
```

Las listas se renderizan con `map` y clave estable:

```jsx
<li key={videojuego.id}>...</li>
<li key={resenya.id}>...</li>
```

### Carga inicial

```jsx
// El efecto se repite cuando cambia "recarga".
useEffect(() => {
  let cancelado = false

  async function cargarDatos() {
    const [v, u, r] = await Promise.allSettled([
      listarVideojuegos(),
      listarUsuarios(),
      listarResenyas(),
    ])
    // Solo se reemplaza cada colección si su petición fue correcta.
  }

  cargarDatos()

  return () => {
    cancelado = true
  }
}, [recarga])
```

- `useEffect` se usa porque cargar datos es un efecto secundario de red.
- El botón «Recargar datos» incrementa `recarga` y vuelve a lanzar el efecto.
- El booleano `cancelado` evita actualizar el estado si el componente se desmonta.
- `Promise.allSettled` permite conservar los datos que sí se hayan cargado si otra colección falla.
- En desarrollo, React `StrictMode` ejecuta el efecto dos veces y se ven GET duplicados. Es normal y no ocurre en producción.

---

## 6. Endpoints utilizados

| Acción en la interfaz | Método | Ruta | Protegida |
|---|---|---|---|
| Cargar videojuegos | GET | `/videojuegos` | No |
| Cargar usuarios | GET | `/usuarios` | No |
| Cargar reseñas | GET | `/resenyas` | No |
| Crear videojuego | POST | `/videojuegos` | Sí |
| Editar videojuego | PATCH | `/videojuegos/:id` | Sí |
| Eliminar videojuego | DELETE | `/videojuegos/:id` | Sí |
| Publicar reseña | POST | `/resenyas` | Sí |
| Eliminar reseña | DELETE | `/resenyas/:id` | Sí |

Las escrituras envían:

```http
x-api-key: <clave configurada en el Backend>
Content-Type: application/json
```

La capa `services/api.js` añade las cabeceras, serializa el cuerpo, interpreta las respuestas y lanza un `Error` con la propiedad `status` y el código HTTP.

---

## 7. Formularios controlados

### VideojuegoForm

- Estado local: `{ nombre, genero, plataforma }`.
- Todos los campos usan `value` y `onChange`.
- `onSubmit` valida, aplica `trim()` y llama a `onGuardar`.
- Al crear correctamente, limpia el formulario.
- Al editar, se monta con una `key` basada en el id y rellena los valores actuales.

### ResenyaForm

- Estado local: `{ videojuegoId, usuarioId, puntuacion, comentario }`.
- Los `<select>` devuelven strings; antes de enviar se convierten con `Number()`.
- Se valida que los ids sean enteros, que la puntuación esté entre 1 y 5 y que el comentario no esté vacío.
- El contador muestra el límite de 500 caracteres.

---

## 8. Manejo de carga y errores

| Situación | Qué ve la persona usuaria |
|---|---|
| Carga inicial | Spinner, «Cargando…» y estado «Conectando con la API…» |
| Fallo parcial de GET | Aviso de error y datos que sí se hayan podido cargar |
| Fallo total de GET con datos previos | Los datos permanecen y aparece un aviso |
| Fallo total sin datos | Mensaje dentro de la lista y opción de recargar |
| Error 401 | «Clave de edición incorrecta o ausente (401)…» |
| Error 400/404/500 | Mensaje devuelto por la API |
| Error de red | «No se pudo contactar con el servidor…» |
| Lista vacía | Mensaje específico; si hay filtros, indica que no hay coincidencias |
| Operación en curso | Botones deshabilitados y texto «Guardando…», «Publicando…» o «Eliminando…» |

Un error de una acción **no sustituye toda la pantalla**: se muestra en un aviso y la interfaz conserva sus datos.

---

## 9. `sessionStorage` y seguridad

- La clave se guarda en `sessionStorage`, no en `localStorage`.
- Se elimina al cerrar la pestaña o al pulsar «Olvidar».
- Si el navegador bloquea `sessionStorage`, la aplicación sigue funcionando en memoria durante la sesión.
- La clave nunca se escribe en el código ni en `VITE_API_URL`.
- El `.env` del Frontend y el del Backend no se entregan.
- La clave real solo existe en el `.env` del Backend.

### Límites de este enfoque

`x-api-key` es una protección sencilla para el ejercicio, no un sistema de autenticación de producción. Cualquier persona con acceso al navegador puede inspeccionar `sessionStorage` o las peticiones. CORS restringe orígenes, pero no autentica clientes. En producción serían necesarios HTTPS, autenticación real, cookies `HttpOnly`, roles, rate limiting y rotación de claves.

---

## 10. Scripts

```powershell
npm run dev      # Servidor de desarrollo en http://localhost:5173
npm run build    # Build de producción en dist/
npm run preview  # Previsualización del build
npm run lint     # ESLint
```

Comprobado:

- `npm run lint` sin errores ni warnings.
- `npm run build` correcto.

---

## 11. Cobertura de requisitos R1–R22

| Requisito | Dónde se cumple |
|---|---|
| R1. React + Vite y puerto fijado | `vite.config.js`, `package.json` |
| R2. Conexión real y CORS con preflight | `services/api.js`, configuración CORS del Backend |
| R3. `VITE_API_URL` | `.env.example`, `services/api.js` |
| R4. Componentes y `services/` | `src/components/` y `src/services/api.js` |
| R5. ≥3 componentes propios con props | 9 componentes, todos reciben props |
| R6. `useState` sin mutar | `App.jsx` y formularios |
| R7. `useEffect` justificado | Carga inicial y listener de `ConfirmDialog` |
| R8. `map` con key estable | `VideojuegoLista.jsx`, `ResenyaLista.jsx` |
| R9. Carga, error y vacío | Listas, avisos, spinner y estados vacíos |
| R10. Formulario controlado y tipos | `VideojuegoForm.jsx`, `ResenyaForm.jsx` |
| R11. Eventos | `onSubmit`, `onChange`, `onClick` |
| R12. GET real | `listarVideojuegos`, `listarUsuarios`, `listarResenyas` |
| R13. POST desde interfaz | Crear videojuego y publicar reseña |
| R14. PATCH/PUT | Editar videojuego |
| R15. DELETE | Eliminar videojuego y reseña |
| R16. Actualización visible | Actualizaciones inmutables y avisos de éxito |
| R17. Fallos sin perder interfaz | Avisos de error, datos conservados |
| R18. Operaciones protegidas | Cabecera `x-api-key` en `services/api.js` |
| R19. `sessionStorage` | `src/utils/sessionStorage.js` |
| R20. Sin secretos reales | Solo URL en `VITE_*`; `.env` fuera de la entrega |
| R21. CSS legible | `App.css`, `index.css` |
| R22. `<label>` y HTML semántico | Formularios y estructura de `App.jsx` |

---

## 12. Evidencias

Las evidencias de interfaz y Network se conservan en el repositorio local, pero
no se incluyen en el zip de entrega.

### Documentación de la entrega

- La memoria de la Fase 3 se entrega en PDF aparte, junto al ZIP del proyecto.
- La memoria de la Fase 2 se conserva en el repositorio como histórico, pero no
  forma parte de la entrega de esta fase.
- No se incluyen la fuente HTML, el guion de defensa oral ni la carpeta de
  capturas en el ZIP de entrega.

---

## 13. Notas y limitaciones

- No se entregan `node_modules`, `dist`, archivos `.env` ni la carpeta `docs/capturas/`.
- La carpeta `gameshelf-api/backend/` es una prueba antigua con Prisma 7 y **no forma parte del proyecto**.
- El Backend sigue teniendo vulnerabilidades de dependencias detectadas por `npm audit`; no afectan al funcionamiento de esta práctica.
- En desarrollo pueden aparecer peticiones GET duplicadas por `React.StrictMode`.
- El objetivo principal es el aprendizaje de React y la integración REST, no un diseño responsive avanzado.

---

## 14. Uso de IA

Se ha utilizado IA como apoyo para revisar código, depurar CORS y redactar documentación. Todo el código entregado se ha revisado y se explica en la memoria y en la defensa oral.

---

## 15. Despliegue en Render

El Frontend se publica como **Static Site**:

| Ajuste | Valor |
|---|---|
| Root Directory | `gameshelf-frontend` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |

La variable `VITE_API_URL` debe apuntar a la URL pública del Backend:

```env
NODE_VERSION=22
VITE_API_URL=https://gameshelf-api-2vdr.onrender.com
```

Vite incrusta esa variable en el build. Si cambia la URL del Backend hay que
volver a desplegar el Frontend; recargar la página no es suficiente.

El Frontend público está en
<https://gameshelf-frontend-uhln.onrender.com>. La explicación completa de
GitHub y Render está en el [README principal](../README.md).
