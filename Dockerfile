# ── Etapa 1: build con Node ────────────────────────────────────────────────────
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

COPY . .

# Railway pasa las variables de entorno como build args cuando se declaran con ARG
# Vite las necesita en tiempo de build, no de runtime
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

ARG VITE_DEFAULT_DESTINATION
ENV VITE_DEFAULT_DESTINATION=$VITE_DEFAULT_DESTINATION

RUN npm run build

# ── Etapa 2: servir con Nginx ──────────────────────────────────────────────────
FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
# nginx.conf usa ${PORT} — se sustituye en tiempo de ejecución con envsubst
COPY nginx.conf /etc/nginx/templates/default.conf.template
EXPOSE 80
