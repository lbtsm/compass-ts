# syntax=docker/dockerfile:1

FROM node:20-bookworm-slim AS deps
WORKDIR /app

COPY package*.json ./
RUN npm ci

FROM deps AS build
WORKDIR /app

COPY tsconfig.json ./
COPY src ./src
RUN npm run build
RUN npm prune --omit=dev

FROM node:20-bookworm-slim AS runtime
ENV NODE_ENV=production

WORKDIR /data

COPY --from=build /app/package*.json /app/
COPY --from=build /app/node_modules /app/node_modules
COPY --from=build /app/app /app/app
COPY --from=build /app/src/chain/sol/chainpool.json /app/src/chain/sol/chainpool.json
COPY --from=build /app/src/chain/sol/receiver.json /app/src/chain/sol/receiver.json

RUN chown -R node:node /data
USER node

CMD ["node", "/app/app/index.js", "-c", "/config/config.json"]
