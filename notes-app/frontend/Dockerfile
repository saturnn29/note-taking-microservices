# ============================================================
# Stage 1: Build
# Uses a full Node image to install dependencies and compile
# the Vite application into optimised static assets.
# The VITE_API_GATEWAY_URL build arg allows the CI pipeline
# to inject the gateway URL at build time for each environment.
# ============================================================
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency manifests first for better layer caching
COPY package.json package-lock.json ./
RUN npm ci --silent

# Copy source and inject the gateway URL as a build argument
COPY . .
ARG VITE_API_GATEWAY_URL=http://api-gateway
ENV VITE_API_GATEWAY_URL=$VITE_API_GATEWAY_URL

RUN npm run build

# ============================================================
# Stage 2: Serve
# A minimal nginx:alpine image — no Node.js, no source code,
# only the compiled static files and an nginx config.
# ============================================================
FROM nginx:alpine AS production

# Remove default nginx static assets and config
RUN rm -rf /usr/share/nginx/html/* /etc/nginx/conf.d/default.conf

# Copy the compiled assets from the builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy our custom nginx config (SPA routing support)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
