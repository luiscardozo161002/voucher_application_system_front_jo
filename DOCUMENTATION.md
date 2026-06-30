# Documentacion Frontend - Sistema de Solicitudes

## 1. Objetivo

Crear un frontend moderno, escalable y mantenible para consumir el backend Spring Boot del sistema de solicitudes.

El frontend debe estar preparado para:

- Autenticacion JWT.
- Refresh token.
- Control de roles.
- Formularios complejos.
- Tablas con paginacion y filtros.
- Catalogos de proveedores, trabajadores y usuarios.
- Gestion de solicitudes.
- Auditoria.
- Documentacion de componentes.
- Testing unitario, de integracion visual y end-to-end.

## 2. Stack Recomendado

```txt
React + TypeScript + Vite
Tailwind CSS
TanStack Query
TanStack Table
React Hook Form
Zod
Zustand
Sonner
React Router
Storybook
Vitest + Testing Library + MSW + Playwright
OpenAPI codegen
```

## 3. Decisiones Principales

### 3.1 React + Vite + TypeScript

Usar React con Vite permite un desarrollo rapido, build liviano y una configuracion simple.

TypeScript debe ser obligatorio para mantener contratos claros con el backend.

### 3.2 Tailwind CSS

Tailwind permite construir una interfaz consistente sin depender de frameworks pesados como MUI.

Recomendacion:

- Crear componentes propios en `shared/ui`.
- Evitar estilos duplicados.
- Usar utilidades como `clsx` y `tailwind-merge`.

### 3.3 TanStack Query

Debe ser la herramienta principal para manejar datos del backend.

Responsabilidades:

- Fetching.
- Cache.
- Reintentos.
- Invalidacion.
- Loading states.
- Error states.
- Mutations.

No guardar listas del backend en Zustand.

### 3.4 Zustand

Usarlo solo para estado global liviano.

Ejemplos correctos:

- Usuario actual.
- Access token.
- Estado del sidebar.
- Preferencias de UI.
- Filtros persistidos.

Ejemplos incorrectos:

- Lista de solicitudes.
- Lista de proveedores.
- Lista de trabajadores.
- Resultados paginados del backend.

### 3.5 React Hook Form + Zod

Usar para todos los formularios.

Ventajas:

- Buen rendimiento.
- Validaciones declarativas.
- Tipado fuerte.
- Integracion sencilla con mensajes de error.

### 3.6 TanStack Table

Usar para tablas de:

- Solicitudes.
- Proveedores.
- Trabajadores.
- Usuarios.
- Auditoria.

Las tablas deben trabajar preferentemente con paginacion y filtros del servidor.

### 3.7 Auth.js

No se recomienda usar Auth.js en esta etapa.

El backend actual ya tiene autenticacion propia:

```txt
POST /api/v1/auth/login
POST /api/v1/auth/refresh
POST /api/v1/auth/logout
GET  /api/v1/auth/me
POST /api/v1/auth/change-password
```

Auth.js tiene mas sentido si el frontend fuera Next.js con BFF o si se integrara OAuth/OIDC con proveedores externos.

Para este proyecto se recomienda un cliente de autenticacion propio.

## 4. Instalacion Del Proyecto

Crear el proyecto:

```bash
pnpm create vite solicitudes-frontend --template react-ts
cd solicitudes-frontend
pnpm install
```

Instalar dependencias principales:

```bash
pnpm add @tanstack/react-query @tanstack/react-table
pnpm add react-router-dom zustand
pnpm add react-hook-form zod @hookform/resolvers
pnpm add sonner
pnpm add clsx tailwind-merge class-variance-authority
pnpm add lucide-react
```

Instalar Tailwind CSS:

```bash
pnpm add -D tailwindcss postcss autoprefixer
pnpm dlx tailwindcss init -p
```

Instalar herramientas de testing:

```bash
pnpm add -D vitest @testing-library/react @testing-library/jest-dom
pnpm add -D @testing-library/user-event jsdom
pnpm add -D msw
pnpm add -D playwright
```

Instalar Storybook:

```bash
pnpm add -D storybook @storybook/react-vite
```

Instalar OpenAPI codegen:

```bash
pnpm add -D openapi-typescript
```

## 5. Variables De Entorno

Crear `.env.local`:

```env
VITE_API_BASE_URL=http://localhost:8081/api/v1
VITE_OPENAPI_URL=http://localhost:8081/api-docs
```

Si Springdoc expone el contrato en otra ruta:

```env
VITE_OPENAPI_URL=http://localhost:8081/v3/api-docs
```

Crear tambien `.env.example`:

```env
VITE_API_BASE_URL=http://localhost:8081/api/v1
VITE_OPENAPI_URL=http://localhost:8081/api-docs
```

## 6. Estructura Recomendada

```txt
src/
  app/
    router/
      AppRouter.tsx
      ProtectedRoute.tsx
    providers/
      AppProviders.tsx
      QueryProvider.tsx
    layout/
      AppLayout.tsx
      Sidebar.tsx
      Header.tsx

  shared/
    api/
      client.ts
      errors.ts
      generated/
    config/
      env.ts
    lib/
      cn.ts
      formatters.ts
    ui/
      button/
      input/
      dialog/
      table/
      select/
      form/
    types/
      api.ts

  entities/
    auth/
      model/
      api/
    user/
      model/
      api/
    supplier/
      model/
      api/
    worker/
      model/
      api/
    request/
      model/
      api/
    audit/
      model/
      api/

  features/
    auth/
      login/
      change-password/
    requests/
      create-request/
      edit-request/
      issue-request/
      cancel-request/
    suppliers/
      create-supplier/
      edit-supplier/
    workers/
      create-worker/
      edit-worker/

  pages/
    login/
      LoginPage.tsx
    dashboard/
      DashboardPage.tsx
    requests/
      RequestsPage.tsx
      RequestDetailPage.tsx
    suppliers/
      SuppliersPage.tsx
    workers/
      WorkersPage.tsx
    users/
      UsersPage.tsx
    audit/
      AuditPage.tsx

  main.tsx
  index.css
```

## 7. Reglas De Arquitectura

### 7.1 Responsabilidad Por Carpeta

```txt
app       -> configuracion global, providers, router y layout
shared    -> codigo reutilizable sin logica de negocio
entities  -> contratos, queries y API por entidad de dominio
features  -> acciones concretas del usuario
pages     -> composicion final de pantallas
```

### 7.2 Reglas De Dependencias

```txt
shared no importa desde app, entities, features ni pages
entities puede importar shared
features puede importar entities y shared
pages puede importar features, entities y shared
app puede importar pages, features, entities y shared
```

### 7.3 Reglas Generales

- No escribir llamadas HTTP dentro de componentes visuales.
- No duplicar tipos del backend si pueden generarse con OpenAPI.
- No guardar server state en Zustand.
- No mezclar componentes UI con reglas de negocio.
- No crear componentes gigantes.
- No poner toda la logica en `pages`.
- No usar `any` salvo casos muy justificados.
- No ocultar errores del backend.

## 8. Cliente API

El backend responde con:

```json
{
  "data": {}
}
```

O en error:

```json
{
  "error": "Mensaje de error",
  "details": []
}
```

Crear `src/shared/api/client.ts`:

```ts
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

type ApiErrorBody = {
  error?: string;
  details?: unknown;
};

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export async function apiClient<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    const errorBody = body as ApiErrorBody | null;

    throw new ApiError(
      errorBody?.error ?? "Error inesperado",
      response.status,
      errorBody?.details,
    );
  }

  return body?.data as T;
}
```

## 9. Autenticacion

### 9.1 Endpoints Del Backend

```txt
POST /api/v1/auth/login
POST /api/v1/auth/refresh
POST /api/v1/auth/logout
GET  /api/v1/auth/me
POST /api/v1/auth/change-password
```

### 9.2 Estrategia Recomendada

Primera version:

- Guardar access token en memoria con Zustand.
- Guardar refresh token solo si es estrictamente necesario.
- Agregar `Authorization: Bearer <token>` en cada request privada.
- Si el backend responde 401, intentar refresh.
- Si refresh falla, limpiar sesion y redirigir a login.

Mejora recomendada para produccion:

- Refresh token en cookie `HttpOnly`, `Secure`, `SameSite`.
- Access token en memoria.
- Logout revoca refresh tokens desde backend.

### 9.3 Store De Auth

```ts
type AuthUser = {
  id: string;
  username: string;
  displayName: string;
  roles: string[];
};

type AuthState = {
  accessToken: string | null;
  user: AuthUser | null;
  setSession: (accessToken: string, user: AuthUser) => void;
  clearSession: () => void;
};
```

## 10. Rutas

Rutas recomendadas:

```txt
/login

/app
/app/dashboard
/app/requests
/app/requests/new
/app/requests/:id
/app/suppliers
/app/workers
/app/users
/app/audit
/app/settings
```

### 10.1 Rutas Protegidas

Crear `ProtectedRoute.tsx` para validar:

- Si hay sesion.
- Si el usuario tiene los roles requeridos.

Ejemplo de uso:

```tsx
<ProtectedRoute roles={["ADMIN", "CAPTURISTA"]}>
  <RequestsPage />
</ProtectedRoute>
```

## 11. Modulos Funcionales

### 11.1 Auth

Pantallas y acciones:

- Login.
- Logout.
- Obtener usuario actual.
- Cambiar contrasena.
- Renovar token.

### 11.2 Solicitudes

Pantallas:

- Listado de solicitudes.
- Detalle de solicitud.
- Crear solicitud.
- Editar borrador.
- Agregar articulos.
- Emitir solicitud.
- Cancelar solicitud.

Filtros:

- Folio.
- Proveedor.
- Trabajador.
- Fecha desde.
- Fecha hasta.
- Estado.
- Creado por.

Estados:

```txt
BORRADOR
EMITIDA
CANCELADA
```

### 11.3 Proveedores

Pantallas:

- Listado.
- Crear proveedor.
- Editar proveedor.
- Activar/desactivar.

Filtros:

- Busqueda general.
- Activo/inactivo.

### 11.4 Trabajadores

Pantallas:

- Listado.
- Crear trabajador.
- Editar trabajador.
- Activar/desactivar.

Filtros:

- Busqueda general.
- Activo/inactivo.
- Tipo de trabajador.

### 11.5 Usuarios

Pantallas:

- Listado.
- Crear usuario.
- Editar usuario.
- Cambiar roles.
- Activar/desactivar usuario.

### 11.6 Auditoria

Pantallas:

- Listado de eventos.
- Filtros por usuario.
- Filtros por entidad.
- Filtros por fechas.

## 12. Formularios

Todos los formularios deben usar:

```txt
React Hook Form + Zod
```

Ejemplo:

```ts
import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().min(1, "Usuario requerido"),
  password: z.string().min(1, "Contrasena requerida"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
```

Reglas:

- Validar en frontend para buena experiencia.
- Validar siempre en backend como fuente final de verdad.
- Mostrar errores por campo cuando existan.
- Mostrar errores de negocio con Sonner.

## 13. Tablas

Usar TanStack Table para tablas de datos.

Todas las tablas deben soportar:

- Loading state.
- Empty state.
- Error state.
- Paginacion.
- Ordenamiento si aplica.
- Filtros.
- Acciones por fila.
- Accesibilidad basica.

Para datos grandes, usar paginacion del servidor.

## 14. UI Y Diseno

El sistema es una herramienta operativa. Debe priorizar velocidad, claridad y lectura.

Principios:

- Sidebar persistente.
- Header con usuario actual y logout.
- Tablas claras.
- Formularios compactos.
- Botones de accion visibles.
- Confirmaciones para acciones destructivas.
- Badges para estados.
- Mensajes de error claros.

Evitar:

- Landing page.
- Hero sections.
- Decoracion excesiva.
- Cards innecesarias.
- Paletas saturadas.

### 14.1 Estados Visuales

```txt
BORRADOR   -> Gris
EMITIDA    -> Verde
CANCELADA  -> Rojo
ACTIVO     -> Verde
INACTIVO   -> Gris
ERROR      -> Rojo
ADVERTENCIA -> Amarillo
```

## 15. Componentes Base

Crear en `shared/ui`:

```txt
Button
Input
Textarea
Select
Combobox
Checkbox
Dialog
ConfirmDialog
DataTable
Badge
FormField
DatePicker
PageHeader
Pagination
Skeleton
EmptyState
ErrorState
```

Los componentes base no deben conocer reglas de negocio.

## 16. Storybook

Documentar primero componentes reutilizables:

```txt
Button
Input
Select
Dialog
ConfirmDialog
DataTable
Badge
FormField
DatePicker
PageHeader
```

No es necesario documentar todas las paginas al inicio.

Storybook debe servir para:

- Revisar estados visuales.
- Probar variantes.
- Documentar el sistema de UI.
- Facilitar mantenimiento.

## 17. OpenAPI Codegen

El backend tiene Springdoc/OpenAPI. Se recomienda generar tipos desde el contrato real.

Script recomendado:

```json
{
  "scripts": {
    "api:types": "openapi-typescript http://localhost:8081/api-docs -o src/shared/api/generated/schema.ts"
  }
}
```

Si la ruta correcta es `/v3/api-docs`:

```json
{
  "scripts": {
    "api:types": "openapi-typescript http://localhost:8081/v3/api-docs -o src/shared/api/generated/schema.ts"
  }
}
```

Reglas:

- No duplicar DTOs manualmente.
- Regenerar tipos cuando cambie el backend.
- Revisar cambios de contrato en Pull Requests.

## 18. Testing

### 18.1 Unit Tests

Probar:

- Formatters.
- Helpers.
- Schemas de Zod.
- Mappers.
- Guards de roles.

### 18.2 Component Tests

Probar:

- Formularios.
- Validaciones.
- Tablas.
- Dialogs.
- Rutas protegidas.

### 18.3 MSW

Usar MSW para mockear API en tests.

Permite probar componentes sin depender del backend real.

### 18.4 Playwright

Flujos E2E recomendados:

```txt
Login correcto
Login incorrecto
Crear proveedor
Crear trabajador
Crear solicitud
Agregar articulos
Emitir solicitud
Cancelar solicitud
Ver auditoria
Logout
```

## 19. Scripts Recomendados

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint": "eslint .",
    "test": "vitest",
    "test:coverage": "vitest --coverage",
    "storybook": "storybook dev -p 6006",
    "build-storybook": "storybook build",
    "e2e": "playwright test",
    "api:types": "openapi-typescript http://localhost:8081/api-docs -o src/shared/api/generated/schema.ts"
  }
}
```

## 20. Calidad De Codigo

Reglas:

- Usar TypeScript estricto.
- Evitar `any`.
- Mantener componentes pequenos.
- Extraer hooks cuando haya logica reutilizable.
- Mantener queries en `entities`.
- Mantener acciones de usuario en `features`.
- Mantener paginas como composicion.
- Usar nombres claros.
- No mezclar estilos, API y reglas de negocio en un solo archivo.

## 21. Orden De Implementacion

```txt
1. Crear proyecto Vite + React + TypeScript
2. Configurar Tailwind
3. Configurar router
4. Configurar providers globales
5. Crear layout principal
6. Crear cliente API
7. Implementar auth
8. Implementar ProtectedRoute
9. Crear componentes base
10. Implementar proveedores
11. Implementar trabajadores
12. Implementar solicitudes
13. Implementar detalle de solicitud
14. Implementar emision y cancelacion
15. Implementar usuarios
16. Implementar auditoria
17. Agregar Storybook
18. Agregar tests unitarios y de componentes
19. Agregar Playwright
20. Pulir UX y accesibilidad
```

## 22. Checklist Inicial

```txt
[ ] Proyecto creado con Vite
[ ] TypeScript en modo estricto
[ ] Tailwind configurado
[ ] Router configurado
[ ] TanStack Query configurado
[ ] Sonner configurado
[ ] Zustand auth store creado
[ ] Cliente API creado
[ ] Login conectado al backend
[ ] Refresh token definido
[ ] ProtectedRoute implementado
[ ] Layout principal creado
[ ] Componentes base creados
[ ] OpenAPI codegen configurado
[ ] Proveedores implementado
[ ] Trabajadores implementado
[ ] Solicitudes implementado
[ ] Auditoria implementado
[ ] Storybook configurado
[ ] Tests configurados
[ ] Playwright configurado
```

## 23. Recomendacion Final

La mejor base para este frontend es una SPA React moderna, modular por dominio y orientada a flujos de usuario.

La combinacion recomendada es:

```txt
React + TypeScript + Vite
Tailwind CSS
TanStack Query
TanStack Table
React Hook Form
Zod
Zustand minimo
Sonner
OpenAPI codegen
Storybook
Vitest + MSW + Playwright
```

Esta arquitectura se alinea bien con el backend Spring Boot Clean Architecture y permite crecer sin convertir el frontend en una mezcla dificil de mantener.
