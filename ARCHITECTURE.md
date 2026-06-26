# Sistema de Solicitudes — Arquitectura Frontend

**Stack:** React 18 + TypeScript + Vite 5 + TanStack Query + Framer Motion
**Version API:** v1
**Ultima actualizacion:** 2026-06-26

---

## Indice

1. [Arquitectura](#1-arquitectura)
2. [Estructura de carpetas](#2-estructura-de-carpetas)
3. [Flujo de datos](#3-flujo-de-datos)
4. [Reglas de dependencias](#4-reglas-de-dependencias)
5. [Cliente HTTP y autenticacion](#5-cliente-http-y-autenticacion)
6. [Rutas y lazy loading](#6-rutas-y-lazy-loading)
7. [State management](#7-state-management)
8. [Animaciones](#8-animaciones)
9. [Como desarrollar](#9-como-desarrollar)
10. [Como debuggear](#10-como-debuggear)
11. [Decisiones de diseno](#11-decisiones-de-diseno)
12. [Roadmap](#12-roadmap)

---

## 1. Arquitectura

`
Navegador
    |
    v
AppRouter (lazy loading por pagina)
    |
    v
AppLayout (Sidebar + Header + AnimatePresence)
    |
    v
PageTransition (Framer Motion fade+slide)
    |
    v
Page (composicion)
    |
    +-- Feature (logica de accion del usuario)
    |       +-- Form (RHF + Zod)
    |       +-- useMutation (TanStack Query)
    |
    +-- Entity API (llamadas HTTP)
    |       +-- apiClient (fetch + JWT + refresh)
    |       +-- ENDPOINTS (URLs centralizadas)
    |
    +-- Shared UI (Button, Input, Dialog, Badge...)
`

---

## 2. Estructura de carpetas

`
src/
  app/
    layout/        <- AppLayout, Sidebar, Header
    providers/     <- QueryProvider, AppProviders + Sonner
    router/        <- AppRouter (lazy) + ProtectedRoute

  shared/
    api/
      client.ts    <- fetch + JWT en memoria + refresh automatico
      endpoints.ts <- TODAS las URLs del API centralizadas
      params.ts    <- buildParams() para query strings
    config/        <- env.ts con variables de entorno tipadas
    lib/           <- cn.ts, formatters.ts
    types/         <- PageResult, Role, RequestStatus, WorkerType
    ui/            <- Button, Input, Badge, Dialog, Skeleton, motion/

  entities/        <- Contratos HTTP y tipos por dominio
    auth.api.ts    <- login, logout, refresh, me, changePassword
    auth.store.ts  <- Zustand: token en memoria + user + roles
    supplier.api.ts
    worker.api.ts
    request.api.ts <- CRUD + issue + cancel + PDF
    user.api.ts
    audit.api.ts

  features/
    auth/login/    <- LoginForm con RHF + Zod

  pages/           <- Composicion final por pantalla
    login/
    dashboard/
    requests/
    suppliers/
    workers/
    users/
    audit/
`

---

## 3. Flujo de datos

**Lectura:**
`
Page -> useQuery -> Entity API -> apiClient -> Backend -> cache TanStack
`

**Escritura:**
`
Form (RHF+Zod) -> useMutation -> Entity API -> apiClient -> Backend
                                                           -> invalidateQueries -> refetch
                                                           -> toast exito/error
`

---

## 4. Reglas de dependencias

`
shared    <- no importa de app, entities, features, pages
entities  <- importa de shared
features  <- importa de entities y shared
pages     <- importa de features, entities y shared
app       <- importa de todo
`

**Prohibido:**
- Llamadas HTTP dentro de componentes visuales
- Server state en Zustand (listas, paginacion, resultados)
- URLs de API fuera de shared/api/endpoints.ts

---

## 5. Cliente HTTP y autenticacion

- **Access token** en memoria JS (no localStorage — proteccion XSS)
- **Refresh token** en cookie HttpOnly — el navegador lo envia solo
- En 401: intenta refresh silencioso una sola vez; si falla emite uth:session-expired
- credentials: 'include' en todos los fetch

---

## 6. Rutas y lazy loading

Todas las paginas usan React.lazy():

`	sx
const RequestsPage = lazy(() =>
  import('@/pages/requests/RequestsPage').then(m => ({ default: m.RequestsPage }))
);
`

- Bundle inicial: solo Login (~50KB menos)
- Cada pagina se descarga al navegar por primera vez
- Suspense muestra PageLoader (skeleton) mientras carga

---

## 7. State management

**Zustand — solo UI global:**
- usuario autenticado, token en memoria, isAuthenticated
- hasRole() para verificar permisos

**TanStack Query — todo server state:**
- Listas paginadas, detalles, catalagos
- Cache, reintentos, stale time, invalidacion automatica

---

## 8. Animaciones

| Elemento | Duracion | Efecto |
|---|---|---|
| Cambio de pagina | 180ms | fade + slide vertical |
| Login card | 300ms | scale + fade |
| Sidebar links | 40ms por item | slide horizontal escalonado |
| Filas de tabla | 30ms por fila | slide horizontal escalonado |
| Dialog | 180ms | scale + fade separado del backdrop |

Regla: ninguna animacion > 350ms.

---

## 9. Como desarrollar

**Nueva pagina:**
1. Crear src/pages/mi-modulo/MiModuloPage.tsx
2. Envolver con <PageTransition>
3. Agregar lazy import en AppRouter.tsx
4. Agregar ruta en Routes
5. Agregar link en Sidebar.tsx

**Nueva entidad del backend:**
1. Crear src/entities/mi-entidad.api.ts
2. Definir interfaces y metodos con apiClient
3. Agregar URLs en shared/api/endpoints.ts

**Nuevo formulario:**
`	sx
const schema = z.object({ campo: z.string().min(1, 'Requerido') });
type Form = z.infer<typeof schema>;
const { register, handleSubmit, formState: { errors } } = useForm<Form>({
  resolver: zodResolver(schema),
});
`

---

## 10. Como debuggear

| Sintoma | Causa | Solucion |
|---|---|---|
| Pantalla en blanco | Error en lazy import | Ver consola del navegador |
| 401 en todas las rutas | Token expirado | Hacer login de nuevo |
| Datos desactualizados | Cache TanStack Query | queryClient.invalidateQueries() |
| PDF no carga | URL sin prefijo /api/v1 | Verificar env.apiBaseUrl en la llamada |
| Animacion no funciona | Sin PageTransition | Agregar wrapper PageTransition |

---

## 11. Decisiones de diseno

**TanStack Query vs Zustand para server state:**
TanStack maneja cache, reintentos, stale time e invalidacion declarativamente. Zustand para server state requiere manejar todo eso manualmente.

**Token en memoria vs localStorage:**
localStorage es accesible por cualquier script (XSS). La memoria JS solo existe en el contexto actual. Cookie HttpOnly es aun mas seguro porque el JS nunca la ve.

**Tailwind vs MUI:**
MUI agrega ~200KB al bundle. Tailwind genera solo las clases usadas y permite control total sin colisiones de estilos.

**Framer Motion vs CSS animations:**
AnimatePresence coordina la animacion de salida antes de que React desmonte — imposible con CSS puro. Necesario para transiciones de ruta.

---

## 12. Roadmap

| Feature | Descripcion | Prioridad |
|---|---|---|
| OpenAPI codegen | orval genera tipos y hooks desde la API | Alta |
| Tests de componentes | Vitest + Testing Library + MSW | Alta |
| Playwright E2E | Flujo completo en navegador | Media |
| Storybook | Documentar componentes base | Media |
| Dark mode | Toggle en Header | Baja |
| Filtros persistidos | Guardar filtros en Zustand | Baja |