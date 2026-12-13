# One image recipe for every backend service. Pick the service with --build-arg SERVICE=...
FROM node:24-alpine

WORKDIR /app

# install dependencies first (cached unless a package.json changes)
COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY services/api-gateway/package.json services/api-gateway/
COPY services/auth-service/package.json services/auth-service/
COPY services/scrum-service/package.json services/scrum-service/
COPY services/notification-service/package.json services/notification-service/
COPY apps/cms/package.json apps/cms/

ARG SERVICE
RUN test -n "$SERVICE" && npm ci --include-workspace-root -w packages/shared -w services/${SERVICE}

COPY tsconfig.base.json ./
COPY packages/shared packages/shared
COPY services/${SERVICE} services/${SERVICE}

ENV NODE_ENV=production
WORKDIR /app/services/${SERVICE}
USER node
CMD ["npm", "start"]
