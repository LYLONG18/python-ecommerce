FROM node:24-alpine AS build
WORKDIR /src
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/web/package.json apps/web/
COPY apps/admin/package.json apps/admin/
COPY packages/ packages/
RUN corepack enable && pnpm install --frozen-lockfile
ARG APP
COPY apps/${APP}/ apps/${APP}/
# Only public client configuration belongs in a browser bundle.
ARG GOOGLE_CLIENT_ID
ARG BAKONG_ACCOUNT_ID
ARG BAKONG_MERCHANT_NAME
COPY infrastructure/docker/web-config.mjs ./
RUN if [ "$APP" = web ]; then node web-config.mjs; fi && pnpm --filter "$APP" build

FROM nginx:alpine
ARG APP
COPY infrastructure/docker/frontend.conf /etc/nginx/conf.d/default.conf
COPY --from=build /src/apps/${APP}/dist/${APP}/browser/ /usr/share/nginx/html/
