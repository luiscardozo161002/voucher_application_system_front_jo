# Sistema de Solicitudes — Arquitectura Frontend

**Stack:** React 18 + TypeScript + Vite 5 + TanStack Query + Framer Motion  
**Version API:** v1  
**Ultima actualizacion:** 2026-07-01

---

## Indice

1. [Arquitectura](#1-arquitectura)
2. [Estructura de carpetas](#2-estructura-de-carpetas)
3. [Flujo de datos](#3-flujo-de-datos)
4. [Reglas de dependencias](#4-reglas-de-dependencias)
5. [Componentes compartidos](#5-componentes-compartidos)
6. [Hooks por pagina](#6-hooks-por-pagina)
7. [Cliente HTTP y autenticacion](#7-cliente-http-y-autenticacion)
8. [Rutas y lazy loading](#8-rutas-y-lazy-loading)
9. [State management](#9-state-management)
10. [Animaciones](#10-animaciones)
11. [Como desarrollar](#11-como-desarrollar)
12. [Como debuggear](#12-como-debuggear)
13. [Decisiones de diseno](#13-decisiones-de-diseno)
14. [Roadmap](#14-roadmap)

---

## 1. Arquitectura

```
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
Page (composicion ligera — solo estado UI y render)
    |
    +-- hooks/use<Entidad>Page.ts  (fetching + mutations desacoplados)
    |       +-- useQuery / useMutation (TanStack Query)
    |
    +-- entities/<entidad>.api.ts  (contratos HTTP)
    |       +-- apiClient (fetch + JWT + refresh automatico)
    |       +-- ENDPOINTS (URLs centralizadas)
    |
    +-- shared/ui/                 (componentes base reutilizables)
            +-- table/DataTable, TablePagination, RowActions
            +-- badge/Badge, ActiveBadge
            +-- search/SearchInput
            +-- filter/FilterSelect
            +-- page-header/PageHeader
            +-- dialog/Dialog, ConfirmDialog
            +-- button/Button
            +-- input/Input
            +-- export/ExportButtons
```

---

## 2. Estructura de carpetas

```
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
    constants/     <- requestStatus.ts, roles.ts
    hooks/         <- useExport.ts (Excel + PDF)
    i18n/          <- messages.ts (textos en Espanol)
    lib/           <- cn.ts, formatters.ts
    types/         <- PageResult<T>, Role, RequestStatus, WorkerType
    ui/
      badge/       <- Badge (CVA variantes), ActiveBadge (toggle visual)
      button/      <- Button (CVA: primary|secondary|ghost|danger, sm|md|lg|icon)
      dialog/      <- Dialog, ConfirmDialog
      empty-state/ <- EmptyState
      export/      <- ExportButtons (Excel + PDF via jsPDF)
      filter/      <- FilterSelect (select reutilizable con disabled)
      form/        <- FormField, FormSelect, FormTextarea
      input/       <- Input (con toggle show/hide password)
      motion/      <- AnimatedRow, PageTransition
      page-header/ <- PageHeader (titulo + boton de accion)
      search/      <- SearchInput (input con icono lupa)
      skeleton/    <- Skeleton, TableSkeleton
      table/       <- DataTable<T>, TablePagination, RowActions

  entities/        <- Contratos HTTP y tipos por dominio
    auth.api.ts    <- login, logout, refresh, me, changePassword
    auth.store.ts  <- Zustand: token en memoria + user + roles + hasRole()
    audit.api.ts   <- search con filtros
    request.api.ts <- CRUD + issue + cancel + PDF + stats
    supplier.api.ts <- search, create, update (toggle active), delete
    user.api.ts    <- list, create, update (toggle active), delete
    worker.api.ts  <- search, create, update (toggle active), delete

  features/
    auth/login/    <- LoginForm con RHF + Zod

  pages/           <- Composicion final por pantalla (solo UI + estado local)
    login/
    dashboard/
    requests/
      RequestsPage.tsx
      RequestDetailPage.tsx
      components/      <- EditRequestDialog, ItemDialog, PdfPreview
      hooks/           <- useRequestDetail.ts
      types.ts
    suppliers/
      SuppliersPage.tsx
      hooks/
        useSuppliersPage.ts  <- useSuppliersQuery, useCreateSupplier,
                                useUpdateSupplier, useToggleSupplierActive,
                                useDeleteSupplier
    workers/
      WorkersPage.tsx
      hooks/
        useWorkersPage.ts    <- useWorkersQuery, useCreateWorker,
                                useUpdateWorker, useToggleWorkerActive,
                                useDeleteWorker
    users/
      UsersPage.tsx
      hooks/
        useUsersPage.ts      <- useUsersQuery, useCreateUser,
                                useUpdateUser, useToggleUserActive,
                                useDeleteUser
    audit/
      AuditPage.tsx
    trash/
      TrashPage.tsx
```

---

## 3. Flujo de datos

**Lectura:**
```
Page -> useQuery (hook de pagina) -> Entity API -> apiClient -> Backend -> cache TanStack
```

**Escritura:**
```
Page (evento UI) -> useMutation (hook de pagina) -> Entity API -> apiClient -> Backend
                                                              -> invalidateQueries -> refetch
                                                              -> toast exito/error
```

**Convencion de hooks de pagina:**
- Se crean en `pages/<modulo>/hooks/use<Modulo>Page.ts`
- Cada hook llama a `useQueryClient()` internamente
- Manejan `toast.success` y `toast.error` — la pagina no necesita hacerlo
- La pagina solo llama `.mutate(data, { onSuccess: closeDialog })` si necesita efecto extra

---

## 4. Reglas de dependencias

```
shared    <- nunca importa de app, entities, features, pages
entities  <- importa de shared
features  <- importa de entities y shared
pages     <- importa de features, entities y shared
app       <- importa de todo
```

**Prohibido:**
- Llamadas HTTP dentro de componentes visuales
- Server state en Zustand (listas, paginacion, resultados)
- URLs de API fuera de `shared/api/endpoints.ts`
- Duplicar logica de query/mutation en mas de un lugar

---

## 5. Componentes compartidos

### DataTable<T>

```tsx
import { DataTable, TablePagination, RowActions } from '@/shared/ui/table';
import type { Column } from '@/shared/ui/table';

const columns: Column<Supplier>[] = [
  { key: 'name', header: 'Nombre', render: s => s.name },
  { key: 'active', header: 'Estado', render: s => <ActiveBadge active={s.active} onToggle={...} /> },
  { key: 'actions', header: 'Acciones', render: s => <RowActions onEdit={...} onDelete={...} /> },
];

<DataTable columns={columns} rows={data} keyExtractor={s => s.id} isLoading={isLoading} />
<TablePagination page={page} totalPages={n} totalElements={n} entityLabel="proveedores" onPrev={...} onNext={...} />
```

### ActiveBadge

```tsx
import { ActiveBadge } from '@/shared/ui/badge/ActiveBadge';

// Solo visual (sin interaccion):
<ActiveBadge active={item.active} />

// Clickable (abre un dialog externo):
<ActiveBadge active={item.active} onToggle={() => setToggleTarget(item)} />

// Deshabilitado (usuario actual no se puede desactivar a si mismo):
<ActiveBadge active={item.active} disabled />
```

### SearchInput

```tsx
import { SearchInput } from '@/shared/ui/search/SearchInput';

<SearchInput
  value={search}
  onChange={v => { setSearch(v); setPage(0); }}
  placeholder="Buscar por nombre..."
  disabled={!hasAnyRecords}
/>
```

### FilterSelect

```tsx
import { FilterSelect } from '@/shared/ui/filter/FilterSelect';

<FilterSelect value={activeFilter} onChange={setActiveFilter} disabled={!hasAnyRecords}>
  <option value="active">Activos</option>
  <option value="inactive">Inactivos</option>
  <option value="all">Todos</option>
</FilterSelect>
```

### PageHeader

```tsx
import { PageHeader } from '@/shared/ui/page-header/PageHeader';

<PageHeader
  title="Proveedores"
  action={<Button onClick={openCreate} size="sm">Nuevo</Button>}
/>
```

### RowActions

```tsx
import { RowActions } from '@/shared/ui/table';

// Ambos botones:
<RowActions onEdit={() => openEdit(row)} onDelete={() => setDeleteTarget(row)} />

// Solo editar (sin boton de eliminar):
<RowActions onEdit={() => openEdit(row)} />
```

---

## 6. Hooks por pagina

Cada pagina con CRUD tiene su archivo de hooks en `hooks/use<Modulo>Page.ts`.  
Patron estandar:

```ts
// pages/suppliers/hooks/useSuppliersPage.ts

export function useSuppliersQuery(search, activeFilter, page) { ... }
export function useSuppliersAnyCheck()                        { ... }
export function useCreateSupplier()                           { ... }
export function useUpdateSupplier()                           { ... }
export function useToggleSupplierActive()                     { ... }
export function useDeleteSupplier()                           { ... }
```

Cada hook:
- Llama `useQueryClient()` internamente
- Invalida la cache con `queryKey: ['<entidad>']`
- Maneja `toast.success` y `toast.error`
- No recibe callbacks — la pagina los adjunta en `.mutate(data, { onSuccess })`

---

## 7. Cliente HTTP y autenticacion

- **Access token** en memoria JS (no localStorage — proteccion XSS)
- **Refresh token** en cookie HttpOnly — el navegador lo envia automaticamente
- En 401: intenta refresh silencioso una vez; si falla emite `auth:session-expired`
- `credentials: 'include'` en todos los fetch

---

## 8. Rutas y lazy loading

Todas las paginas usan `React.lazy()`:

```tsx
const SuppliersPage = lazy(() =>
  import('@/pages/suppliers/SuppliersPage').then(m => ({ default: m.SuppliersPage }))
);
```

- Bundle inicial: solo Login (~50KB menos)
- Cada pagina se descarga al navegar por primera vez
- `Suspense` muestra `PageLoader` (skeleton) mientras carga

---

## 9. State management

**Zustand — solo estado global de UI:**
- usuario autenticado, token en memoria, `isAuthenticated`
- `hasRole(...roles)` para verificar permisos en componentes

**TanStack Query — todo server state:**
- Listas paginadas, detalles, catalogos
- Cache, reintentos, stale time, invalidacion automatica

---

## 10. Animaciones

| Elemento | Duracion | Efecto |
|---|---|---|
| Cambio de pagina | 180ms | fade + slide vertical |
| Login card | 300ms | scale + fade |
| Sidebar links | 40ms por item | slide horizontal escalonado |
| Filas de tabla | 30ms por fila | slide horizontal escalonado |
| Dialog | 180ms | scale + fade separado del backdrop |

Regla: ninguna animacion > 350ms.

---

## 11. Como desarrollar

### Nueva pagina con CRUD

1. Crear `src/pages/<modulo>/<Modulo>Page.tsx` con `<PageTransition>`
2. Crear `src/pages/<modulo>/hooks/use<Modulo>Page.ts` con todos los hooks
3. Agregar URLs en `shared/api/endpoints.ts`
4. Crear `src/entities/<modulo>.api.ts` con metodos HTTP
5. Agregar lazy import en `AppRouter.tsx`
6. Agregar ruta en `Routes`
7. Agregar link en `Sidebar.tsx`

### Nueva columna en DataTable

```tsx
const columns: Column<MiEntidad>[] = [
  {
    key: 'miCampo',
    header: 'Mi Campo',
    cellClass: 'text-gray-600',        // opcional
    render: item => item.miCampo,
  },
];
```

### Nuevo formulario

```ts
const schema = z.object({ campo: z.string().min(1, 'Requerido') });
type Form = z.infer<typeof schema>;
const { register, handleSubmit, formState: { errors } } = useForm<Form>({
  resolver: zodResolver(schema),
});
```

---

## 12. Como debuggear

| Sintoma | Causa | Solucion |
|---|---|---|
| Pantalla en blanco | Error en lazy import | Ver consola del navegador |
| 401 en todas las rutas | Token expirado | Hacer login de nuevo |
| Datos desactualizados | Cache TanStack Query | `queryClient.invalidateQueries()` |
| Badge no reacciona al clic | `onToggle` no pasado o `disabled=true` | Revisar props de `ActiveBadge` |
| Mutation sin toast | Error silenciado en el componente | Mover la mutacion al hook de pagina |
| PDF no carga | URL sin prefijo `/api/v1` | Verificar `env.apiBaseUrl` |
| Animacion no funciona | Sin `PageTransition` | Agregar wrapper `<PageTransition>` |

---

## 13. Decisiones de diseno

**Hooks de pagina separados de la UI:**  
Cada modulo tiene su `hooks/use<Modulo>Page.ts`. Esto permite cambiar la logica de fetching (query keys, invalidaciones, toast) sin tocar el JSX, y reutilizar queries en otros componentes si se necesita.

**ActiveBadge con prop `onToggle`:**  
El badge en si no llama a la mutacion — solo dispara `onToggle`. La pagina decide si mostrar un confirm dialog o mutar directamente. Esto hace el componente testeable y sin dependencias de negocio.

**DataTable con columnas como array:**  
Las columnas se definen cerca de la pagina (no en el componente), lo que mantiene la flexibilidad sin props drilling excesivo. El tipo `Column<T>` garantiza que `render` recibe el tipo correcto.

**TanStack Query vs Zustand para server state:**  
TanStack maneja cache, reintentos, stale time e invalidacion declarativamente. Zustand para server state requiere manejar todo eso manualmente.

**Token en memoria vs localStorage:**  
localStorage es accesible por cualquier script (XSS). La memoria JS solo existe en el contexto actual. Cookie HttpOnly es aun mas segura.

---

## 14. Roadmap

| Feature | Descripcion | Prioridad |
|---|---|---|
| Tests de componentes | Vitest + Testing Library + MSW | Alta |
| Playwright E2E | Flujo completo: login, crear solicitud, emitir, auditar | Alta |
| OpenAPI codegen | orval genera tipos y hooks desde la API — eliminar DTOs manuales | Media |
| Storybook | Documentar Button, Badge, DataTable, Dialog, Input | Media |
| Dark mode | Toggle en Header, variables CSS | Baja |
| Filtros persistidos | Guardar filtros activos en URL params | Baja |
