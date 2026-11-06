# AGENTS.md — Contexto del proyecto GameShelf Fase 2

> Archivo de contexto para agentes que trabajen en este repositorio.
> Última actualización: 6 de noviembre de 2026.
> **No forma parte de la entrega académica**: excluirlo del zip.

---

## 1. Resumen

**GameShelf** es un proyecto incremental de prácticas del ciclo **DAW** (Desarrollo de Aplicaciones Web) del **IES Julio Verne** (Bargas, Toledo), asignatura **PDAUF** (Programación de Aplicaciones utilizando Frameworks), curso **2026–2027**.

- **Autor:** Adrián Botonero.
- **Fase actual:** Fase 2 — Frontend con React + Vite.
- **Backend:** se reutiliza el de la Fase 1, actualizado para la Fase 2 (Express + Prisma + SQLite).
- **Ruta local del repositorio:** `D:\2 DAW\Framework (PDAUF)`.
- **Objetivo:** SPA de biblioteca de videojuegos y reseñas que consume la API real, sin mocks, con CRUD, filtros, formularios controlados, manejo de errores y protección de escrituras mediante `x-api-key`.

La documentación académica está en:

- `README.md` — visión general y puesta en marcha.
- `gameshelf-frontend/README.md` — documentación detallada del Frontend y cobertura de requisitos R1–R22.
- `gameshelf-frontend/docs/memoria.pdf` — memoria de la Fase 2.
- `memoria.pdf` (raíz) — copia de la memoria personalizada que se entrega junto al zip.

---

## 2. Estructura

```text
D:\2 DAW\Framework (PDAUF)\
├── gameshelf-api/                 Backend Express + Prisma + SQLite
│   ├── index.js                   API REST y middleware x-api-key
│   ├── prisma/
│   │   ├── schema.prisma          Modelos Videojuego, Usuario y Resenya
│   │   ├── dev.db                 Base de datos SQLite de práctica
│   │   └── migrations/
│   ├── .env.example               Plantilla de variables de entorno
│   └── package.json
├── gameshelf-frontend/            Frontend React + Vite
│   ├── docs/
│   │   └── memoria.pdf            Copia de la memoria incluida en el zip
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── components/            9 componentes propios
│   │   ├── services/api.js        Capa única de acceso HTTP
│   │   ├── utils/sessionStorage.js
│   │   ├── App.jsx                Estado principal y composición
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example               VITE_API_URL=http://localhost:3000
│   ├── vite.config.js             Puerto 5173 con strictPort
│   └── package.json
├── README.md
├── AGENTS.md                      Este archivo (no se entrega)
├── memoria.pdf                    Memoria personalizada (entrega externa)
└── PDAUF-BotoneroAdrian_Fase2.zip Entrega final
```

> La carpeta `gameshelf-frontend/docs/capturas/` existe en local con 11 capturas
> de evidencias, pero **no se incluye en el zip de entrega**.

---

## 3. Stack y versiones

### Frontend

- React `^19.3.1` + React DOM `^19.3.1`.
- Vite `^8.3.5`.
- JavaScript moderno con ESM.
- CSS propio, sin Bootstrap ni librerías de UI.
- ESLint `^10.14.0` con reglas de hooks y React Refresh.

### Backend

- Node.js + Express `^5.3.0`.
- Prisma `^6.19.3` y `@prisma/client`.
- SQLite (`gameshelf-api/prisma/dev.db`).
- `cors`, `dotenv`.

### Scripts

Frontend (`gameshelf-frontend/`):

```powershell
npm run dev      # Vite en http://localhost:5173
npm run build    # Build de producción en dist/
npm run preview  # Previsualización del build
npm run lint     # ESLint
```

Backend (`gameshelf-api/`):

```powershell
npm start        # node index.js (API en http://localhost:3000)
npm run dev      # node --watch index.js
npm run db:studio
```

> `npm test` del Backend no ejecuta pruebas reales: muestra un mensaje y sale
> con código 1. No interpretarlo como un fallo del proyecto.

---

## 4. Puesta en marcha

### Backend

```powershell
cd "D:\2 DAW\Framework (PDAUF)\gameshelf-api"
npm install
npx prisma generate
npx prisma migrate deploy
npm start
```

Crear `.env` a partir de `.env.example`:

```env
DATABASE_URL="file:./dev.db"
PORT=3000
CORS_ORIGIN="http://localhost:5173,http://127.0.0.1:5173"
API_KEY="tu-clave-local"
```

### Frontend

```powershell
cd "D:\2 DAW\Framework (PDAUF)\gameshelf-frontend"
npm install
Copy-Item .env.example .env
npm run dev
```

Abrir `http://localhost:5173` e introducir en «Clave de edición» el mismo valor
de `API_KEY` del Backend para habilitar las escrituras.

---

## 5. Configuración y seguridad

- `.env` y `.env.*` están ignorados por Git; solo se entrega `.env.example`.
- `VITE_API_URL` solo contiene la URL pública de la API. **No hay secretos en variables `VITE_*`.**
- La clave real vive únicamente en el `.env` del Backend y en `sessionStorage` del navegador.
- La clave se guarda en `sessionStorage` con la clave `gameshelf.claveEdicion`; se borra al cerrar la pestaña o pulsar «Olvidar».
- CORS permite `http://localhost:5173` y `http://127.0.0.1:5173` por defecto.
- `x-api-key` es una protección de práctica, **no autenticación de producción**.
- No incluir claves reales en el repositorio, en capturas ni en la documentación.

---

## 6. API

Base: `http://localhost:3000`.

| Acción | Método | Ruta | Protegida |
|---|---|---|---|
| Listar videojuegos | GET | `/videojuegos` | No |
| Listar usuarios | GET | `/usuarios` | No |
| Listar reseñas | GET | `/resenyas` | No |
| Crear videojuego | POST | `/videojuegos` | Sí |
| Editar videojuego | PATCH | `/videojuegos/:id` | Sí |
| Eliminar videojuego | DELETE | `/videojuegos/:id` | Sí |
| Crear reseña | POST | `/resenyas` | Sí |
| Eliminar reseña | DELETE | `/resenyas/:id` | Sí |

Las escrituras envían:

```http
x-api-key: <clave configurada en el Backend>
Content-Type: application/json
```

Códigos esperados: `200`, `201`, `400`, `401`, `404`, `500`.
El Backend valida campos, ids, puntuación (1–5) y comentario (máximo 500 caracteres).
Al borrar un videojuego, elimina también sus reseñas en una transacción.

---

## 7. Modelo de datos

```prisma
model Videojuego {
  id         Int    @id @default(autoincrement())
  nombre     String
  genero     String
  plataforma String
}

model Usuario {
  id     Int    @id @default(autoincrement())
  nombre String
  correo String @unique
}

model Resenya {
  id           Int    @id @default(autoincrement())
  puntuacion   Int
  comentario   String
  videojuegoId Int
  usuarioId    Int
}
```

> En Prisma no hay relaciones declaradas entre `Resenya`, `Videojuego` y
> `Usuario`; el borrado en cascada de reseñas se hace manualmente en el
> Backend dentro de una transacción.

---

## 8. Arquitectura del Frontend

`App.jsx` es la fuente de verdad de las colecciones y acciones:

- Estado: `videojuegos`, `usuarios`, `resenyas`, `cargando`, `errorCarga`, `errorAccion`, `aviso`, `clave`, `accionEnCurso`, `recarga`, `videojuegoEditando`, `confirmacion`, `busqueda`, `genero`.
- Carga inicial con `useEffect` y `Promise.allSettled` para conservar las colecciones que sí se hayan cargado.
- Actualizaciones inmutables con `map`, `filter` y spread.
- Listas renderizadas con `map` y `key` estable por `id`.
- `React.StrictMode` puede provocar GET duplicados en desarrollo; es normal.
- Componentes: `Aviso`, `Cabecera`, `ClaveEdicion`, `ConfirmDialog`, `FiltrosVideojuegos`, `ResenyaForm`, `ResenyaLista`, `VideojuegoForm`, `VideojuegoLista`.
- `services/api.js` centraliza las peticiones, cabeceras, serialización y errores con `status`.

### Formularios

- `VideojuegoForm`: `{ nombre, genero, plataforma }`, validación, `trim()` y limpieza tras crear.
- `ResenyaForm`: `{ videojuegoId, usuarioId, puntuacion, comentario }`; convierte ids con `Number()`, valida puntuación 1–5 y límite de 500 caracteres.

### Manejo de estados

- Carga: spinner y «Cargando…».
- Error parcial: aviso y conservación de datos.
- Error 401: mensaje específico de clave incorrecta o ausente.
- Error de red: aviso sin perder la interfaz.
- Lista vacía: mensaje específico; con filtros, indica que no hay coincidencias.
- Operación en curso: botones deshabilitados y textos «Guardando…», «Publicando…», «Eliminando…».

---

## 9. Estado actual de la entrega

Preparación final realizada:

- `memoria.pdf` (raíz) es la memoria **personalizada por el autor**.
  - Tamaño: **455.544 bytes**.
  - Páginas: **6**.
  - SHA-256: `55454b581dd4e459d0eac19636232418a67ee0994eea9e14c128f19879c1f0cc`.
  - Origen: `C:\Users\Tarde\Downloads\memoria.pdf`.
  - **No regenerar ni editar este PDF.**
- `gameshelf-frontend/docs/memoria.pdf` debe ser una copia **idéntica** de `memoria.pdf`.
- Los README ya no describen la carpeta de capturas como parte de la entrega.
- La carpeta `gameshelf-frontend/docs/capturas/` se conserva en local, pero queda fuera del zip.
- El zip final se llama `PDAUF-BotoneroAdrian_Fase2.zip` y debe incluir `gameshelf-frontend/docs/memoria.pdf`.
- Verificación final del 6/11/2026:
  - Zip: **38 entradas**, 473.392 bytes, SHA-256 `CABE7E8EE444C5A605E7CEEF7C8E9386A6E04D01290E18622C1B04F8C11AFB23`.
  - Sin entradas de capturas, `node_modules`, `dist`, `.env` ni `gameshelf-api/backend/`.
  - `testzip()` correcto y PDF interno idéntico al externo.
  - `npm run lint` y `npm run build` correctos.

Archivos finales de entrega (solo estos dos, en la raíz del proyecto):

```text
PDAUF-BotoneroAdrian_Fase2.zip
memoria.pdf
```

---

## 10. Reglas de empaquetado del zip

El zip **debe excluir**:

- `node_modules/`
- `dist/`
- `.env` y `.env.*` (salvo `.env.example`)
- `generated/`
- `target/`
- `.git/`
- `gameshelf-api/backend/` (prueba antigua con Prisma 7, no forma parte del proyecto)
- `gameshelf-frontend/docs/capturas/` (evidencias locales)
- `AGENTS.md` (contexto interno para agentes)

El zip **debe incluir**:

- `README.md` y `.gitignore` de la raíz.
- `gameshelf-api/` con su `.gitignore`, código, Prisma, migraciones y `dev.db`.
- `gameshelf-frontend/` con su `.gitignore`, código, configuración y `docs/memoria.pdf`.
- `gameshelf-frontend/docs/memoria.pdf` idéntico a `memoria.pdf`.

No crear el zip directamente desde la raíz del repositorio sin exclusiones: así
se colarían `.git`, `node_modules`, `dist` y las capturas. Usar una carpeta
temporal de staging y luego comprimir su contenido.

### Verificación mínima

1. `zipfile.ZipFile(...).testzip()` devuelve `None`.
2. No hay entradas con `capturas`, `node_modules`, `/dist/`, `gameshelf-api/backend/` ni `.env`.
3. El SHA-256 de `gameshelf-frontend/docs/memoria.pdf` dentro del zip coincide con el de `memoria.pdf`.
4. El número de entradas y la lista de archivos coinciden con el contenido esperado.
5. El PDF externo y el interno siguen siendo el mismo archivo personalizado.

---

## 11. Reglas para futuros agentes

- Trabajar preferentemente en español y mantener el tono y la estructura de la documentación existente.
- No regenerar ni modificar `memoria.pdf`: es un documento personalizado del autor. Si hay que actualizarlo, copiar el archivo que indique el usuario y verificar su hash.
- No borrar `gameshelf-frontend/docs/capturas/` del disco sin permiso explícito; solo debe excluirse del zip.
- No añadir mocks: el Frontend debe seguir consumiendo la API real.
- Mantener la separación `components/`, `services/` y `utils/`.
- Mantener las actualizaciones de estado inmutables y las `key` estables.
- No introducir secretos en el código, en `.env.example` ni en variables `VITE_*`.
- Si se toca código, ejecutar `npm run lint` y `npm run build` en `gameshelf-frontend/`.
- Si se toca documentación o entrega, actualizar también la copia interna y reconstruir/verificar el zip.
- Antes de borrar o sobrescribir archivos del usuario, comprobar su contenido y pedir confirmación si hay dudas.

---

## 12. Limitaciones conocidas

- No hay tests automatizados reales; las pruebas fueron manuales y E2E durante el desarrollo.
- `npm audit` del Backend reporta vulnerabilidades de dependencias; no impiden el funcionamiento de la práctica.
- `x-api-key` es una protección didáctica, no un sistema de autenticación de producción.
- El diseño responsive es básico; el objetivo principal es aprender React y la integración REST.
- `React.StrictMode` duplica los GET en desarrollo; no ocurre en producción.
- La base de datos SQLite `dev.db` se incluye con datos de práctica.

---

## 13. Comandos rápidos de verificación

Comprobar el PDF:

```powershell
Get-FileHash .\memoria.pdf -Algorithm SHA256
```

Comprobar el zip:

```powershell
python -c "import zipfile,hashlib; z=zipfile.ZipFile(r'.\PDAUF-BotoneroAdrian_Fase2.zip'); print(len(z.namelist())); print(z.testzip()); print(hashlib.sha256(z.read('gameshelf-frontend/docs/memoria.pdf')).hexdigest())"
```

Estado del repositorio:

```powershell
git status --short
git log --oneline -5
```
