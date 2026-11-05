# GameShelf Fase 2 · Guion de defensa oral

> Documento de preparación para la exposición del proyecto.
> Duración objetivo: **8–10 minutos** de demostración + preguntas.
> No contiene claves reales. Usa la clave configurada en el `.env` local del Backend.

---

## 1. Antes de empezar

### Material necesario

- Backend arrancado en `http://localhost:3000`.
- Frontend arrancado en `http://localhost:5173`.
- Navegador con la aplicación abierta y DevTools disponible.
- Pestaña Network limpia.
- Clave de edición local a mano (no mostrarla en pantalla).
- Base de datos con Minecraft, Valorant, Adrian, Ana y una reseña.

### Comprobación rápida

```powershell
Invoke-RestMethod http://localhost:3000/videojuegos
Invoke-RestMethod http://localhost:3000/usuarios
Invoke-RestMethod http://localhost:3000/resenyas
```

Si el Backend no responde:

```powershell
cd "..\gameshelf-api"
npm start
```

Si el Frontend no responde:

```powershell
cd "..\gameshelf-frontend"
npm run dev
```

### Orden de la demo

1. Interfaz inicial y arquitectura.
2. Lecturas reales y Network.
3. Alta de videojuego (POST 201).
4. Edición (PATCH 200).
5. Borrado con confirmación (DELETE 200).
6. Reseña (POST) y filtro.
7. Error 401 con clave incorrecta.
8. Error de red sin perder la interfaz.
9. Código: estado, `useEffect`, formularios controlados y `sessionStorage`.
10. Cierre y Bloque 3.

---

## 2. Guion cronometrado

### 0:00–0:45 · Presentación

> «GameShelf es una biblioteca de videojuegos con reseñas. Continúo el Backend de la Fase 1, hecho con Express, Prisma y SQLite, y añado un Frontend React + Vite que consume la API real. No hay mocks: todas las lecturas y escrituras van contra el servidor.»

Mencionar:

- Proyecto incremental.
- Se mantiene la temática y el Backend.
- Frontend en el puerto fijo 5173.
- API en el puerto 3000.

### 0:45–2:00 · Arquitectura y componentes

> «El Frontend se organiza en componentes. `App` es la fuente de verdad: guarda videojuegos, usuarios y reseñas, y las acciones CRUD. Los componentes de presentación reciben props y notifican eventos hacia arriba. Todo el acceso HTTP está centralizado en `services/api.js`.»

Enseñar el árbol:

```text
App
├── Cabecera → ClaveEdicion
├── Aviso
├── Biblioteca
│   ├── VideojuegoForm
│   ├── FiltrosVideojuegos
│   └── VideojuegoLista → VideojuegoCard
├── Reseñas
│   ├── ResenyaForm
│   └── ResenyaLista → ResenyaItem
└── ConfirmDialog
```

Puntos clave:

- 11 componentes propios además de `App`.
- Todos reciben props.
- `services/api.js` construye las peticiones y traduce errores.
- El Backend aplica CORS y protege las escrituras con `x-api-key`.

### 2:00–3:15 · Carga inicial y Network

Abrir DevTools → Network → Fetch/XHR y recargar.

> «Al montar la aplicación se lanzan tres GET en paralelo con `Promise.allSettled`: videojuegos, usuarios y reseñas. Si una colección falla, las otras se muestran igualmente. En desarrollo se ven dos juegos de peticiones por `React.StrictMode`; es normal y no ocurre en producción.»

Enseñar:

- Las tarjetas con datos reales.
- La cabecera «Conectando con la API…» / estado correcto.
- La media de reseñas calculada en el cliente.
- Los filtros.

### 3:15–4:15 · POST protegido

1. Escribir la clave en «Clave de edición» y pulsar **Guardar**.
2. Rellenar el formulario de videojuego.
3. Pulsar **Añadir videojuego**.
4. En Network, abrir la petición `POST /videojuegos`.

> «El servicio añade `Content-Type: application/json` y `x-api-key`. Como es cross-origin, el navegador hace primero un preflight `OPTIONS`, que el Backend responde con 204. El POST devuelve 201 y el nuevo videojuego aparece sin recargar la página.»

Enseñar:

- 201 Created.
- Cabecera `x-api-key` (sin revelar el valor).
- Aviso de éxito.
- Actualización inmediata del contador y de la lista.

### 4:15–5:00 · PATCH

1. Pulsar **Editar** en una tarjeta.
2. Cambiar la plataforma.
3. Guardar.

> «`App` guarda el videojuego en edición. El formulario se monta con una `key` basada en su id para reinicializar el estado local. Al guardar se envía un PATCH y la lista se actualiza con `map`, reemplazando solo el elemento afectado.»

Enseñar:

- PATCH 200.
- Aviso de actualización.
- El formulario vuelve a modo alta.

### 5:00–5:40 · DELETE con confirmación

1. Pulsar **Eliminar**.
2. Enseñar el diálogo.
3. Confirmar.

> «El borrado pide confirmación en un diálogo modal. El `useEffect` del diálogo escucha Escape y limpia el listener al desmontarse. El DELETE elimina el videojuego y, en el Backend, sus reseñas asociadas dentro de una transacción. La interfaz filtra el elemento y las reseñas afectadas.»

Enseñar:

- DELETE 200.
- Diálogo cerrado.
- Lista y contadores actualizados.

### 5:40–6:20 · Reseña y filtros

1. Publicar una reseña.
2. Enseñar la conversión de tipos en el formulario.
3. Probar el filtro por nombre y por género.

> «Los `select` y el campo numérico devuelven strings. Antes de enviar convierto los ids y la puntuación con `Number()` y valido que sean enteros y que la puntuación esté entre 1 y 5. La reseña aparece y la media se recalcula.»

### 6:20–7:10 · Error 401

1. Pulsar **Olvidar**.
2. Intentar crear un videojuego sin clave (o con una incorrecta).
3. Enseñar el aviso y Network.

> «El Backend responde 401. La aplicación no se rompe ni borra los datos: muestra un aviso con un mensaje específico y mantiene la interfaz. La clave no está en el código ni en ninguna variable `VITE_*`; solo vive en el `.env` del Backend y, temporalmente, en `sessionStorage`.»

Enseñar:

- 401 Unauthorized.
- Aviso en pantalla.
- La lista sigue visible.

### 7:10–7:45 · Error de red

1. Detener el Backend o marcar offline en DevTools.
2. Intentar una operación.
3. Restaurar.

> «Si falla la red, el servicio lanza un error propio y la interfaz muestra un aviso comprensible. Los datos que ya estaban cargados se conservan. No se sustituye toda la pantalla por un mensaje de error.»

### 7:45–9:00 · Código

Enseñar, sin extender demasiado:

- `App.jsx`: estados principales y actualizaciones inmutables.
- `cargarDatos` + `useCallback` + `useEffect`.
- `VideojuegoForm` / `ResenyaForm`: `value`, `onChange`, `onSubmit`, `preventDefault`, `trim`, `Number`.
- `VideojuegoLista` / `ResenyaLista`: `map` con `key={id}`.
- `services/api.js`: `fetch`, cabeceras, `ApiError`, `obtenerMensajeError`.
- `sessionStorage.js`: lectura/escritura con `try/catch`.

### 9:00–10:00 · Cierre

> «La Fase 2 queda completa: CRUD real, formularios controlados, estados de carga/error/vacío, protección de escrituras, sesión temporal y documentación con evidencias. Para el Bloque 3 quedan rutas, autenticación real, pruebas automatizadas y mejoras de API como paginación y filtros en servidor.»

---

## 3. Preguntas probables y respuestas

### ¿Por qué React y Vite?

React permite construir la interfaz con componentes reutilizables y estado declarativo. Vite ofrece un servidor de desarrollo rápido, recarga en caliente y un build optimizado. El puerto está fijado en `vite.config.js` con `strictPort: true` para que la URL de CORS sea estable.

### ¿Por qué el estado principal está en `App`?

Porque varias zonas necesitan los mismos datos: la biblioteca, los filtros, el resumen, el formulario de reseñas y la media. Elevar el estado evita duplicarlo y mantener copias sincronizadas. Los formularios sí tienen estado local porque solo les importa el valor de sus campos.

### ¿Por qué no usar Redux o Context?

Para el tamaño del proyecto, `useState` en `App` es suficiente y más fácil de explicar. Context o una librería de estado tendrían sentido si el árbol creciera mucho o si muchos componentes lejanos necesitaran los mismos datos.

### ¿Por qué `useEffect`? ¿No se pueden cargar los datos directamente?

La carga es un efecto secundario externo al render. Hacer `fetch` directamente en el cuerpo del componente provocaría peticiones en cada render. `useEffect` se ejecuta después del montaje y con dependencias controladas. En este caso depende de `cargarDatos`, que es estable gracias a `useCallback`.

### ¿Por qué se ven dos GET iguales en Network?

Por `React.StrictMode` en desarrollo: React monta, desmonta y vuelve a montar los componentes para detectar efectos mal limpiados. El efecto se ejecuta dos veces. En producción no ocurre. No es un fallo de la aplicación.

### ¿Por qué `Promise.allSettled` y no `Promise.all`?

Con `Promise.all`, un solo fallo rechaza todo el conjunto y se perderían las colecciones que sí habían cargado. Con `allSettled`, cada resultado se trata por separado: se muestran los datos disponibles y se informa de los fallos.

### ¿Por qué la clave va en una cabecera y no en la URL?

Las URLs quedan en historiales, logs y capturas. Una cabecera es más adecuada para una credencial y es la que el Backend valida. Aun así, `x-api-key` es una protección sencilla de práctica, no autenticación de producción.

### ¿Por qué `sessionStorage` y no `localStorage`?

`sessionStorage` dura lo que la pestaña: al cerrarla, la clave desaparece. `localStorage` persistiría indefinidamente y no es necesario para esta práctica. Además, la clave se puede borrar manualmente con «Olvidar».

### ¿La clave está segura en el Frontend?

No se incluye en el bundle ni en variables `VITE_*`. Se pide en tiempo de ejecución y se guarda en `sessionStorage`, que es accesible desde DevTools. Es una medida para no persistirla, no para ocultarla de la persona que usa el navegador. La clave real vive en el `.env` del Backend, que no se entrega.

### ¿Por qué hay un preflight `OPTIONS`?

Porque las escrituras son peticiones cross-origin con `Content-Type: application/json` y una cabecera personalizada `x-api-key`. El navegador pregunta primero al servidor si permite esas cabeceras y ese método. El Backend responde 204 con `Access-Control-Allow-*`.

### ¿Qué diferencia hay entre 401 y 403?

401 significa que falta la autenticación o la clave no es válida. 403 significa que la petición está autenticada o es comprensible, pero el origen o el recurso no está permitido. En el proyecto, un origen no autorizado devuelve 403 y una clave ausente/incorrecta devuelve 401.

### ¿Por qué PATCH y no PUT?

PATCH modifica parcialmente un recurso. La interfaz envía solo los campos del formulario. PUT se usaría para reemplazar el recurso completo. Para esta práctica, PATCH encaja con la edición parcial.

### ¿Cómo se evita mutar el estado?

Siempre se crea una nueva referencia: `[...actuales, nuevo]`, `actuales.map(...)` o `actuales.filter(...)`. Nunca se hace `push`, `splice` o asignación directa sobre el array del estado. Así React detecta el cambio y vuelve a renderizar.

### ¿Por qué `key={videojuego.id}`?

Porque el id es estable y único. Usar el índice del array puede provocar que React reutilice el estado equivocado al insertar, eliminar o reordenar elementos. La clave ayuda a identificar cada elemento.

### ¿Por qué el formulario de edición usa una `key` distinta?

Para forzar el remontaje del formulario cuando cambia el videojuego seleccionado. Así su estado local se inicializa con los valores del nuevo elemento y no arrastra los de la edición anterior.

### ¿Cómo se convierten los tipos?

Los controles HTML devuelven strings. En `ResenyaForm` se usa `Number()` para `videojuegoId`, `usuarioId` y `puntuacion`, y se valida con `Number.isInteger()` y el rango 1–5. En el Backend también se validan los tipos y los campos obligatorios.

### ¿Qué pasa si la API está caída?

`fetch` lanza una excepción de red; `api.js` la transforma en un `ApiError` con estado 0 y un mensaje que pide comprobar el Backend. La interfaz muestra un aviso y conserva los datos que ya tenía. El formulario no se limpia si la operación falla.

### ¿Por qué no se borra la pantalla al fallar una acción?

Porque el error se guarda en `errorAccion` y se muestra en un `Aviso`. Las colecciones siguen en el estado y los componentes siguen montados. Solo se pierde la operación concreta, no la interfaz entera.

### ¿Cómo se muestra la carga?

Con `cargando` en `App`: las listas muestran un spinner y un texto, la cabecera muestra «Conectando con la API…» y los botones se deshabilitan durante las operaciones. Los estados vacíos son distintos de los estados de carga.

### ¿Qué pasa con las reseñas al borrar un videojuego?

El Backend las elimina en una transacción. En el Frontend, tras el DELETE correcto, se filtran las reseñas cuyo `videojuegoId` coincide con el videojuego borrado. El aviso indica cuántas reseñas se eliminaron.

### ¿Por qué no hay alta de usuarios en la interfaz?

El servicio `crearUsuario` existe, pero la interfaz de esta fase se centra en videojuegos y reseñas. Los usuarios se consumen desde el selector. El requisito de POST desde la interfaz se cumple con videojuegos y reseñas. Sería una ampliación natural para el Bloque 3.

### ¿Qué mejorarías en producción?

- Autenticación real con sesiones o JWT y cookies `HttpOnly`/`SameSite`.
- HTTPS.
- Roles y permisos.
- Rate limiting y rotación de claves.
- Validación y sanitización en servidor (ya hay validación básica).
- Paginación y filtros en servidor.
- Pruebas automatizadas de componentes y E2E en CI.
- Revisión de dependencias y `npm audit`.

### ¿Qué es CORS y qué no resuelve?

CORS es una política del navegador que controla qué orígenes pueden leer respuestas de otro origen. No es autenticación y no impide que un cliente HTTP directo llame a la API. Por eso las escrituras necesitan la clave y, en producción, autenticación de verdad.

### ¿Por qué el Frontend no usa Bootstrap?

Se ha hecho CSS propio para practicar maquetación, mantener un tema oscuro coherente y no añadir dependencias innecesarias. La legibilidad y el HTML semántico están cuidados.

### ¿Qué evidencia hay de las pruebas?

- Capturas 01–08 de la interfaz: alta, edición, borrado, reseña y errores.
- Capturas 09–11 de Network: POST 201, POST 401 y cuerpo JSON del 401.
- README con la cobertura R1–R22.
- Memoria PDF de 6 páginas.
- Scripts temporales de pruebas de Backend y E2E con Playwright.

---

## 4. Cambios en vivo que podrían pedir

### Añadir un filtro por plataforma

1. Nuevo estado `plataforma` en `App`.
2. Pasar `plataforma` y `onPlataforma` a `FiltrosVideojuegos`.
3. Añadir un `<select>` con las plataformas únicas.
4. Filtrar `videojuegosVisibles` por `videojuego.plataforma === plataforma`.
5. Incluir el nuevo filtro en `hayFiltros` y en «Limpiar».

### Añadir edición de reseñas

1. Estado `resenyaEditando` en `App`.
2. Reutilizar o ampliar `ResenyaForm` con valores iniciales.
3. Añadir `actualizarResenya` en `services/api.js` con PATCH.
4. Implementar la ruta PATCH en el Backend.
5. Actualizar `resenyas` con `map` y limpiar el modo edición.

### Añadir alta de usuarios

1. Añadir un formulario controlado con nombre y correo.
2. Llamar a `crearUsuario(datos, clave)`.
3. Actualizar `usuarios` con `[...actuales, nuevo]`.
4. Gestionar 409 para correo duplicado.
5. Mostrar el nuevo usuario en el selector de reseñas.

### Cancelar peticiones al desmontar

1. Crear un `AbortController` en `cargarDatos`.
2. Pasarlo a `fetch` en `api.js`.
3. Abortar en la limpieza del `useEffect`.
4. Distinguir `AbortError` de un error real.

### Paginación o búsqueda en servidor

1. Añadir `page` y `limit` como query params.
2. Devolver `{ datos, total, page }` desde el Backend.
3. Guardar la página actual en `App`.
4. Ajustar los controles de navegación.
5. Mantener los filtros actuales como estado de la URL con React Router.

---

## 5. Plan de contingencia

| Problema | Qué hacer |
|---|---|
| El Backend no arranca | Revisar el puerto 3000, el `.env` y que `npm install` esté hecho. |
| El Frontend no arranca | Revisar el puerto 5173 y `strictPort`; ejecutar `npm install`. |
| Error de CORS | Comprobar `CORS_ORIGIN` y que el Frontend esté en `http://localhost:5173`. |
| 401 inesperado | Revisar que la clave introducida coincide con `API_KEY` del Backend. |
| La base está vacía | Ejecutar las migraciones y revisar el `dev.db`; no borrar el archivo en caliente. |
| Network no muestra el preflight | Filtrar por «All» o recargar con DevTools abierto; el preflight puede estar agrupado. |
| Se ve la clave en una captura | No usar esa captura; las de la entrega ya están enmascaradas. |
| Una operación falla en directo | Explicar el aviso, conservar la calma y mostrar que los datos siguen visibles. |

---

## 6. Mapa rápido de requisitos para la defensa

| Requisito | Frase para la defensa |
|---|---|
| R1 | «React + Vite, puerto 5173 fijo con `strictPort`.» |
| R2 | «API real y CORS con preflight `OPTIONS` 204.» |
| R3 | «`VITE_API_URL` centraliza la URL en `api.js`.» |
| R4 | «11 componentes y una capa `services/`.» |
| R5 | «Todos los componentes reciben props.» |
| R6 | «Estado inmutable con spread, map y filter.» |
| R7 | «`useEffect` para la carga y para el listener de Escape.» |
| R8 | «`map` con `key={id}` en videojuegos y reseñas.» |
| R9 | «Carga, error y vacío tienen estados propios.» |
| R10 | «Formularios controlados y `Number()` para los tipos.» |
| R11 | «`onSubmit`, `onChange` y `onClick` en toda la interfaz.» |
| R12 | «GET real de las tres colecciones.» |
| R13 | «POST de videojuego y reseña desde la interfaz.» |
| R14 | «PATCH para editar videojuegos.» |
| R15 | «DELETE de videojuego y reseña con confirmación.» |
| R16 | «Actualización visible sin recargar.» |
| R17 | «Errores en aviso, sin perder la interfaz.» |
| R18 | «Cabecera `x-api-key` en las escrituras.» |
| R19 | «`sessionStorage` para la clave temporal.» |
| R20 | «Sin secretos en el Frontend ni en `VITE_*`.» |
| R21 | «CSS propio, tema oscuro y legible.» |
| R22 | «`label htmlFor` y HTML semántico.» |

---

## 7. Frase final

> «GameShelf Fase 2 demuestra un Frontend React completo conectado a una API real: componentes con props, estado inmutable, efectos justificados, formularios controlados, CRUD protegido, errores bien tratados y una sesión temporal. La base queda preparada para seguir creciendo en el Bloque 3.»
