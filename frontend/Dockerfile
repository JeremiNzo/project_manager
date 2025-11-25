FROM node:18-alpine AS base

WORKDIR /app

# Dependencias
FROM base AS dependencies
COPY package*.json ./
RUN npm install && npm cache clean --force

# Build
FROM base AS build
COPY --from=dependencies /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Producción con nginx
FROM nginx:alpine AS production
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]

