# Sistema de Solicitudes — Frontend

SPA React para el Sistema de Solicitudes de Compra.
**Juarez de Oriente S.A. de C.V.**

---

## Stack

| Capa | Tecnologia |
|---|---|
| Framework | React 18 + TypeScript + Vite 5 |
| Estilos | Tailwind CSS v4 |
| Server state | TanStack Query v5 |
| UI state | Zustand |
| Formularios | React Hook Form + Zod |
| Animaciones | Framer Motion |
| Routing | React Router v6 |
| Notificaciones | Sonner |
| Iconos | Lucide React |

---

## Requisitos

- Node.js 22+
- pnpm 10+
- Backend Spring Boot en `localhost:8081`

---

## Ejecucion

```bash
pnpm install   # solo primera vez
pnpm dev       # servidor en http://localhost:5173
```

El proxy de Vite redirige `/api` al backend en `8081` — no se necesita configuracion adicional.

---

## Variables de entorno

`.env.local` (ya incluido):

```env
VITE_API_BASE_URL=/api/v1
```

---

## Usuarios de prueba

| Usuario | Contrasena | Rol |
|---|---|---|
| admin | Admin123! | ADMIN |
| capturista | Capturista1! | CAPTURISTA |

---

## Scripts

```bash
pnpm dev            # Desarrollo con HMR
pnpm build          # Build de produccion
pnpm preview        # Previsualizar build
pnpm lint           # ESLint
pnpm test           # Vitest
```

---

## Documentacion adicional

Ver [ARQUITECTURA.md](ARQUITECTURA.md) para la arquitectura detallada, patrones, reglas de dependencias y guia para agregar nuevas features.