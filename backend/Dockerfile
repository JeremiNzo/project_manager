FROM node:18-alpine AS base

WORKDIR /app

# Dependencias de producción
FROM base AS dependencies
COPY package*.json ./
RUN npm install --omit=dev && npm cache clean --force

# Dependencias de desarrollo
FROM base AS dev-dependencies
COPY package*.json ./
RUN npm install && npm cache clean --force

# Build
FROM base AS build
COPY --from=dev-dependencies /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Producción
FROM base AS production
ENV NODE_ENV=production
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/package*.json ./

EXPOSE 3000

CMD ["node", "dist/index.js"]

