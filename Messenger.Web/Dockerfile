# Stage 1: Build Frontend
FROM node:20-alpine AS build
WORKDIR /app

COPY Messenger.Web/package*.json ./
RUN npm ci

COPY Messenger.Web/ ./
RUN npm run build

# Stage 2: Serve với Nginx
FROM nginx:alpine AS final
COPY --from=build /app/dist /usr/share/nginx/html
COPY Messenger.Web/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
