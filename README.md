# GameShelf — Proyecto incremental Fase 2

Repositorio de trabajo de la **Fase 2 (Frontend React + Vite)** del proyecto GameShelf, manteniendo el Backend real de la Fase 1.

**Autor:** Adrián Botonero.

```text
gameshelf-api/       Backend Express + Prisma + SQLite (Fase 1 actualizado)
gameshelf-frontend/  Frontend React + Vite (Fase 2)
docs/                Documentación de contexto y entrega
```

---

## Puesta en marcha rápida

### 1. Backend

```powershell
cd gameshelf-api
npm install
npx prisma generate
npx prisma migrate deploy
npm start
```

API: `http://localhost:3000`.

Crear `.env` a partir de `.env.example` y configurar `API_KEY`. El archivo `.env` no se entrega.

### 2. Frontend

```powershell
cd gameshelf-frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Aplicación: `http://localhost:5173`.

Introducir en la interfaz la misma clave configurada en `API_KEY` para habilitar las escrituras.

---

## Documentación

- [README detallado del Frontend](gameshelf-frontend/README.md)
- [AGENT.md — contexto completo del proyecto](docs/AGENT.md)
- [Memoria PDF](gameshelf-frontend/docs/memoria.pdf) y [fuente HTML](gameshelf-frontend/docs/memoria.html)
- [Guion de defensa oral](gameshelf-frontend/docs/defensa-oral.md)
- `gameshelf-frontend/docs/capturas/` — evidencias de interfaz y Network.

---

## Funcionalidad principal

- GET real de videojuegos, usuarios y reseñas.
- POST, PATCH y DELETE de videojuegos.
- POST y DELETE de reseñas.
- Filtros por nombre y género.
- Formularios controlados con validación y conversión de tipos.
- Carga, errores HTTP, errores de red y estados vacíos.
- Protección de escrituras con `x-api-key`.
- Clave temporal en `sessionStorage`.

---

## Requisitos y pruebas

- Cobertura de R1–R22 documentada en el README del Frontend.
- `npm run lint` y `npm run build` correctos.
- Pruebas de Backend y E2E realizadas durante el desarrollo.
- Capturas 01–11 en `gameshelf-frontend/docs/capturas/`.

---

## Entrega

El zip debe excluir:

- `node_modules/`
- `dist/`
- `.env`
- `generated/`
- `target/`
- `.git/`
- `gameshelf-api/backend/` (prueba antigua no utilizada)

Archivo de entrega:

```text
Botonero_Adrian_Fase2.zip
```

---

## Seguridad

- No se incluyen claves reales en el repositorio ni en variables `VITE_*`.
- La clave de edición vive únicamente en el `.env` del Backend y en la sesión del navegador.
- Las capturas de Network tienen la clave enmascarada.
- `x-api-key` es una protección de práctica, no un sistema de autenticación de producción.
