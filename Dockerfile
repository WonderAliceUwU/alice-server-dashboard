# Use a Node base image to build the app
FROM node:20-alpine AS build

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy the rest of the application code
COPY . .

# Build the app
RUN npm run build

# Runtime stage: Node server to enable persistent config writes
FROM node:20-alpine AS runtime
WORKDIR /app

# Only copy package files necessary for runtime deps and install (express)
COPY package*.json ./
RUN npm install --omit=dev

# Copy build output and server
COPY --from=build /app/dist ./dist
COPY server ./server

# Data directory for persistent config.json (mount this as a volume)
ENV DATA_DIR=/data
VOLUME ["/data"]

EXPOSE 3000
CMD ["node", "server/server.js"]
