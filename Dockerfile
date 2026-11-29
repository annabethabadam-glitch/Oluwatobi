# ===========================================================================
# FLOW CRM — Production Dockerfile (Server + Frontend, target: twenty)
# Mirrors packages/twenty-docker/twenty/Dockerfile without the all-in-one
# twenty-app-dev stage so Railway and container hosts build/run the production
# server+frontend image directly as the final stage.
# ===========================================================================

FROM node:26.13.1-alpine3.23@sha256:39d8c143e60e99ae98f014bebea1e72fc96d3c9bdf9504bc3a27af5c05bfa39f AS node-base

# Node 26 images no longer bundle Yarn; run the release pinned in .yarnrc.yml.
RUN printf '%s\n' '#!/bin/sh' 'exec node "/app/$(sed -n "s/^yarnPath: //p" /app/.yarnrc.yml)" "$@"' \
      > /usr/local/bin/yarn && \
    chmod +x /usr/local/bin/yarn

# ===========================================================================
# Dependency stages
# ===========================================================================

FROM node-base AS front-deps

WORKDIR /app

COPY ./package.json ./yarn.lock ./.yarnrc.yml ./tsconfig.base.json ./nx.json /app/
COPY ./.yarn/releases /app/.yarn/releases
COPY ./.yarn/patches /app/.yarn/patches

COPY ./packages/twenty-ui/package.json /app/packages/twenty-ui/
COPY ./packages/twenty-shared/package.json /app/packages/twenty-shared/
COPY ./packages/twenty-front/package.json /app/packages/twenty-front/
COPY ./packages/twenty-front-component-renderer/package.json /app/packages/twenty-front-component-renderer/
COPY ./packages/twenty-sdk/package.json /app/packages/twenty-sdk/
COPY ./packages/twenty-client-sdk/package.json /app/packages/twenty-client-sdk/

RUN yarn workspaces focus twenty-monorepo twenty-front twenty-front-component-renderer twenty-ui twenty-shared twenty-sdk twenty-client-sdk && yarn cache clean && npx nx reset


FROM node-base AS server-deps

WORKDIR /app

COPY ./package.json ./yarn.lock ./.yarnrc.yml ./tsconfig.base.json ./nx.json /app/
COPY ./.yarn/releases /app/.yarn/releases
COPY ./.yarn/patches /app/.yarn/patches

COPY ./packages/twenty-emails/package.json /app/packages/twenty-emails/
COPY ./packages/twenty-server/package.json /app/packages/twenty-server/
COPY ./packages/twenty-server/patches /app/packages/twenty-server/patches
COPY ./packages/twenty-shared/package.json /app/packages/twenty-shared/
COPY ./packages/twenty-client-sdk/package.json /app/packages/twenty-client-sdk/
COPY ./packages/twenty-oxlint-rules/package.json /app/packages/twenty-oxlint-rules/

RUN yarn workspaces focus twenty-monorepo twenty-server twenty-emails twenty-shared twenty-client-sdk && yarn cache clean && npx nx reset


FROM server-deps AS twenty-server-build

COPY ./packages/twenty-emails /app/packages/twenty-emails
COPY ./packages/twenty-shared /app/packages/twenty-shared
COPY ./packages/twenty-client-sdk /app/packages/twenty-client-sdk
COPY ./packages/twenty-server /app/packages/twenty-server

RUN npx nx run twenty-server:lingui:extract && \
    npx nx run twenty-server:lingui:compile && \
    npx nx run twenty-emails:lingui:extract && \
    npx nx run twenty-emails:lingui:compile

RUN npx nx run twenty-server:build

RUN find /app/packages/twenty-server/dist -name '*.d.ts' -delete \
 && rm -rf /app/packages/twenty-server/dist/packages/twenty-server/test

RUN yarn workspaces focus --production twenty-emails twenty-shared twenty-client-sdk twenty-server


FROM front-deps AS twenty-front-build

ARG FRONT_BUILD_MAX_OLD_SPACE_SIZE=6144

COPY ./packages/twenty-front /app/packages/twenty-front
COPY ./packages/twenty-front-component-renderer /app/packages/twenty-front-component-renderer
COPY ./packages/twenty-ui /app/packages/twenty-ui
COPY ./packages/twenty-shared /app/packages/twenty-shared
COPY ./packages/twenty-sdk /app/packages/twenty-sdk
COPY ./packages/twenty-client-sdk /app/packages/twenty-client-sdk

RUN npx nx run twenty-front:lingui:extract && \
    npx nx run twenty-front:lingui:compile

RUN if [ -d /app/packages/twenty-front/build ]; then \
      echo "Using pre-built frontend from host"; \
    else \
      NODE_OPTIONS="--max-old-space-size=${FRONT_BUILD_MAX_OLD_SPACE_SIZE}" npx nx build twenty-front; \
    fi


# ===========================================================================
# Production server runtime
# ===========================================================================

FROM node-base AS twenty-server

RUN apk add --no-cache \
    'curl>=8.22.0-r0' \
    'libexpat>=2.8.5-r0' \
    'nghttp2-libs>=1.69.0-r0' \
    'libcrypto3>=3.5.8-r0' \
    'libssl3>=3.5.8-r0' \
    'postgresql18-client>=18.7-r0' \
    'zlib>=1.4-r0' \
    'jq>=1.8.2-r0'

COPY ./packages/twenty-docker/twenty/entrypoint.sh /app/entrypoint.sh
RUN chmod +x /app/entrypoint.sh

RUN printf '%s\n' \
    '#!/bin/sh' \
    'set -e' \
    '' \
    'if [ "${1:-}" = "/app/railway-entrypoint.sh" ]; then' \
    '  shift' \
    'fi' \
    '' \
    'if [ "${_RAILWAY_ENTRYPOINT_DONE:-}" = "1" ]; then' \
    '  exec "$@"' \
    'fi' \
    'export _RAILWAY_ENTRYPOINT_DONE=1' \
    '' \
    'if [ -z "${NODE_PORT:-}" ] && [ -n "${PORT:-}" ]; then' \
    '  export NODE_PORT="${PORT}"' \
    'fi' \
    '' \
    'if [ -z "${PG_DATABASE_URL:-}" ] && [ -n "${DATABASE_URL:-}" ]; then' \
    '  export PG_DATABASE_URL="${DATABASE_URL}"' \
    'fi' \
    '' \
    'if [ -z "${NODE_OPTIONS:-}" ] && [ -r /sys/fs/cgroup/memory.max ]; then' \
    '  mem_max=$(cat /sys/fs/cgroup/memory.max 2>/dev/null || echo "")' \
    '  case "$mem_max" in' \
    '    ""|max) ;;' \
    '    *[!0-9]*) ;;' \
    '    *)' \
    '      if [ "$mem_max" -le 1288490188 ]; then' \
    '        export NODE_OPTIONS="--max-old-space-size=768"' \
    '      fi' \
    '      ;;' \
    '  esac' \
    'fi' \
    '' \
    'append_family_zero() {' \
    '  url="$1"' \
    '  case "$url" in' \
    '    *.railway.internal*)' \
    '      case "$url" in' \
    '        *family=*) printf "%s" "$url" ;;' \
    '        *\?*) printf "%s&family=0" "$url" ;;' \
    '        *) printf "%s?family=0" "$url" ;;' \
    '      esac' \
    '      ;;' \
    '    *) printf "%s" "$url" ;;' \
    '  esac' \
    '}' \
    '' \
    'if [ -n "${REDIS_URL:-}" ]; then' \
    '  export REDIS_URL="$(append_family_zero "${REDIS_URL}")"' \
    'fi' \
    '' \
    'if [ -n "${REDIS_QUEUE_URL:-}" ]; then' \
    '  export REDIS_QUEUE_URL="$(append_family_zero "${REDIS_QUEUE_URL}")"' \
    'fi' \
    '' \
    'if [ "${DISABLE_DB_MIGRATIONS:-}" != "true" ]; then' \
    '  if [ -z "${PG_DATABASE_URL:-}" ]; then' \
    '    echo "ERROR: PG_DATABASE_URL (or DATABASE_URL) must be set when DISABLE_DB_MIGRATIONS is not true." >&2' \
    '    exit 1' \
    '  fi' \
    '' \
    '  retries=0' \
    '  until psql "${PG_DATABASE_URL}" -c "SELECT 1" >/dev/null 2>&1; do' \
    '    retries=$((retries + 1))' \
    '    if [ "$retries" -ge 30 ]; then' \
    '      echo "PostgreSQL did not become ready in time; continuing to entrypoint..." >&2' \
    '      break' \
    '    fi' \
    '    echo "Waiting for PostgreSQL (${retries}/30)..."' \
    '    sleep 2' \
    '  done' \
    'fi' \
    '' \
    'exec /app/entrypoint.sh "$@"' \
    > /app/railway-entrypoint.sh && \
    chmod +x /app/railway-entrypoint.sh

WORKDIR /app/packages/twenty-server

ARG APP_VERSION
ENV APP_VERSION=$APP_VERSION
ENV NODE_ENV=production

COPY --chown=1000 --from=twenty-server-build /app/package.json /app/yarn.lock /app/.yarnrc.yml /app/
COPY --chown=1000 --from=twenty-server-build /app/tsconfig.base.json /app/nx.json /app/
COPY --chown=1000 --from=twenty-server-build /app/.yarn /app/.yarn
COPY --chown=1000 --from=twenty-server-build /app/node_modules /app/node_modules

COPY --chown=1000 --from=twenty-server-build /app/packages/twenty-server/package.json /app/packages/twenty-server/
COPY --chown=1000 --from=twenty-server-build /app/packages/twenty-server/dist /app/packages/twenty-server/dist
COPY --chown=1000 --from=twenty-server-build /app/packages/twenty-server/patches /app/packages/twenty-server/patches
COPY --chown=1000 --from=twenty-server-build /app/packages/twenty-server/scripts /app/packages/twenty-server/scripts
RUN chmod +x /app/packages/twenty-server/scripts/command-background.sh

COPY --chown=1000 --from=twenty-server-build /app/packages/twenty-shared/package.json /app/packages/twenty-shared/
COPY --chown=1000 --from=twenty-server-build /app/packages/twenty-shared/dist /app/packages/twenty-shared/dist
COPY --chown=1000 --from=twenty-server-build /app/packages/twenty-emails/package.json /app/packages/twenty-emails/
COPY --chown=1000 --from=twenty-server-build /app/packages/twenty-emails/dist /app/packages/twenty-emails/dist
COPY --chown=1000 --from=twenty-server-build /app/packages/twenty-client-sdk/package.json /app/packages/twenty-client-sdk/
COPY --chown=1000 --from=twenty-server-build /app/packages/twenty-client-sdk/dist /app/packages/twenty-client-sdk/dist

RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx \
      /usr/local/include/node && \
    find /app/node_modules -type d -name example -prune -exec rm -rf {} +

RUN mkdir -p /app/.local-storage /app/packages/twenty-server/.local-storage && \
    chown 1000:1000 /app/.local-storage /app/packages/twenty-server/.local-storage

USER 1000

EXPOSE 3000

CMD ["node", "dist/main"]
ENTRYPOINT ["/app/railway-entrypoint.sh"]


# ===========================================================================
# Final stage: twenty (server + built FLOW CRM frontend)
# ===========================================================================

FROM twenty-server AS twenty

COPY --chown=1000 --from=twenty-front-build /app/packages/twenty-front/build /app/packages/twenty-server/dist/front

LABEL org.opencontainers.image.source=https://github.com/annabethabadam-glitch/Oluwatobi
LABEL org.opencontainers.image.description="FLOW CRM production image (server + frontend) configured for Railway."
