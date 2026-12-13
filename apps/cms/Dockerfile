# Build the CMS with Vite, then serve the static files with nginx.
# Build context is the repo root (the npm lockfile lives there):
#   docker build -f apps/cms/Dockerfile .

FROM node:24-alpine AS build
WORKDIR /repo
COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY services/auth-service/package.json services/auth-service/
COPY services/scrum-service/package.json services/scrum-service/
COPY services/notification-service/package.json services/notification-service/
COPY services/api-gateway/package.json services/api-gateway/
COPY apps/cms/package.json apps/cms/
RUN npm ci --include-workspace-root -w apps/cms

COPY tsconfig.base.json ./
COPY apps/cms apps/cms
ARG VITE_API_URL=http://localhost:4000
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build -w apps/cms

FROM nginx:1.29-alpine
COPY apps/cms/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/cms/dist /usr/share/nginx/html
EXPOSE 80
