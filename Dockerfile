### ####################
### BUILDER
### ####################
FROM node:26-alpine AS builder

# set working directory
WORKDIR /app

# install app dependencies
RUN npm install --global --allow-scripts=pnpm pnpm@12.31.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN ["pnpm", "install", "--frozen-lockfile"]

# build app
COPY . /app
RUN ["pnpm", "run", "build"]

# keep only runtime dependencies
RUN ["pnpm", "prune", "--prod"]



### ####################
### RUNNER
### ####################
FROM node:26-alpine AS runner

# Apply Alpine security updates and install curl for the health check.
RUN apk upgrade --no-cache && apk add --no-cache curl
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx

# set working directory
WORKDIR /app

# copy compiled app from builder stage
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

# export application port
ENV PORT=3001
EXPOSE $PORT

# enable health check
HEALTHCHECK CMD sh -c "curl -f http://localhost:$PORT/api/health || exit 1"

# start app
CMD ["node", "./dist/main.js"]
