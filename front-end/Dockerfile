# Build stage
FROM node:22-bookworm-slim AS builder

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . ./

RUN npm run build

# RUN stage

FROM node:22-bookworm-slim AS runner

WORKDIR /app

COPY --from=builder /app/dist ./dist

RUN npm install -g serve

EXPOSE 5173

# ENTRYPOINT ["npx", "vite", "--host", "0.0.0.0", "--port", "5173"]

ENTRYPOINT ["serve", "-s", "dist", "-l", "5173"]
