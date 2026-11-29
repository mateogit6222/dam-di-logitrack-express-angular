# --- Etapa 1: Construcción reproducible de Angular / Ionic ---
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG SUPABASE_URL=""
ARG SUPABASE_ANON_KEY=""
ENV SUPABASE_URL=${SUPABASE_URL}
ENV SUPABASE_ANON_KEY=${SUPABASE_ANON_KEY}

RUN npm run config:env \
 && npx tsc -p tsconfig.app.json --noEmit \
 && npm run build -- --configuration production

# --- Etapa 2: Servidor estático Nginx minimalista con enrutamiento SPA ---
FROM nginx:1.27-alpine AS runtime

COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/www /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
