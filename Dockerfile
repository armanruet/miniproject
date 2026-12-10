# TRUSTLAB — multi-stage build: Node build stage → nginx:alpine.
# Matches the project's documented deploy target (project.md; TASK-009 scope).
# Both stages are multi-arch; the target server (Hetzner CAX21) is linux/arm64.
FROM node:24-slim AS build

ARG SOURCE_COMMIT=unknown

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
RUN npm run build

FROM nginx:alpine

ARG SOURCE_COMMIT=unknown
LABEL org.opencontainers.image.revision=$SOURCE_COMMIT

COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK CMD wget --no-verbose --tries=1 --spider http://localhost/ || exit 1
CMD ["nginx", "-g", "daemon off;"]
