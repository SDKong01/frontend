# Stage 1: Dependencies
FROM node:20-alpine3.22 AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy package files
COPY package.json ./

# Clear npm cache to ensure no old package metadata is involved
RUN npm cache clean --force

# Install dependencies with force flag to bypass peer dependency conflicts
RUN npm install --legacy-peer-deps --no-package-lock

# Stage 2: Builder
FROM node:20-alpine3.22 AS builder
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy application code
COPY . .

# Build arguments
ARG NEXT_PUBLIC_SENNA_API_URL
ARG NEXT_PUBLIC_MONZA_API_URL
ARG NEXT_PUBLIC_KIMBALL_API_URL
ARG NEXT_PUBLIC_MONZA_DEFAULT_OLAP_URL
ARG NEXT_PUBLIC_AUTH_BYPASS
ARG NEXT_PUBLIC_MONZA_CONNECTION_MODE
ARG NEXT_PUBLIC_IS_DEMO
ARG NEXT_PUBLIC_SENNA_URL
ARG NEXT_PUBLIC_LONG_MOCK_DELAY
ARG NEXT_PUBLIC_SHORT_MOCK_DELAY
ARG NEXT_PUBLIC_KIMBALL_V2_URL=https://kimballapp.netlify.app
ARG NEXT_PUBLIC_USE_DATASET_MOCKS
ARG NEXT_PUBLIC_DEFAULT_SCHEMA
ARG NEXT_PUBLIC_API_BASE_PATH
ARG NEXT_PUBLIC_API_TIMEOUT
ARG NEXT_PUBLIC_API_KEY

# Environment variables for build time
ENV NEXT_PUBLIC_KEYCLOAK_URL=https://auth-dev.kainam.app
ENV NEXT_PUBLIC_KEYCLOAK_REALM=kainam-dev
ENV NEXT_PUBLIC_KEYCLOAK_CLIENT_ID=kainam-frontend
ENV NEXT_PUBLIC_SENNA_API_URL=${NEXT_PUBLIC_SENNA_API_URL}
ENV NEXT_PUBLIC_MONZA_API_URL=${NEXT_PUBLIC_MONZA_API_URL}
ENV NEXT_PUBLIC_KIMBALL_API_URL=${NEXT_PUBLIC_KIMBALL_API_URL}
ENV NEXT_PUBLIC_AUTH_BYPASS=${NEXT_PUBLIC_AUTH_BYPASS}
ENV NEXT_PUBLIC_MONZA_CONNECTION_MODE=${NEXT_PUBLIC_MONZA_CONNECTION_MODE}
ENV NEXT_PUBLIC_IS_DEMO=${NEXT_PUBLIC_IS_DEMO}
ENV NEXT_PUBLIC_MONZA_DEFAULT_CONNECTION_NAME="Default Monza Connection"
ENV NEXT_PUBLIC_MONZA_DEFAULT_OLAP_URL=${NEXT_PUBLIC_MONZA_DEFAULT_OLAP_URL}
ENV NEXT_PUBLIC_MONZA_DEFAULT_CATALOG="Monza"
ENV NEXT_PUBLIC_SENNA_URL=${NEXT_PUBLIC_SENNA_URL}
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_PUBLIC_LONG_MOCK_DELAY=${NEXT_PUBLIC_LONG_MOCK_DELAY}
ENV NEXT_PUBLIC_SHORT_MOCK_DELAY=${NEXT_PUBLIC_SHORT_MOCK_DELAY}
ENV NEXT_PUBLIC_KIMBALL_V2_URL=${NEXT_PUBLIC_KIMBALL_V2_URL}
ENV NEXT_PUBLIC_USE_DATASET_MOCKS=${NEXT_PUBLIC_USE_DATASET_MOCKS}
ENV NEXT_PUBLIC_DEFAULT_SCHEMA=${NEXT_PUBLIC_DEFAULT_SCHEMA}
ENV NEXT_PUBLIC_API_BASE_PATH=${NEXT_PUBLIC_API_BASE_PATH}
ENV NEXT_PUBLIC_API_TIMEOUT=${NEXT_PUBLIC_API_TIMEOUT}
ENV NEXT_PUBLIC_API_KEY=${NEXT_PUBLIC_API_KEY}


# Create .env file for build
RUN echo "NEXT_PUBLIC_SENNA_API_URL=${NEXT_PUBLIC_SENNA_API_URL}" > .env && \
    echo "NEXT_PUBLIC_MONZA_API_URL=${NEXT_PUBLIC_MONZA_API_URL}" >> .env && \
    echo "NEXT_PUBLIC_KIMBALL_API_URL=${NEXT_PUBLIC_KIMBALL_API_URL}" >> .env && \
    echo "NEXT_PUBLIC_MONZA_DEFAULT_CONNECTION_NAME=Default Monza Connection" >> .env && \
    echo "NEXT_PUBLIC_MONZA_DEFAULT_OLAP_URL=${NEXT_PUBLIC_MONZA_DEFAULT_OLAP_URL}" >> .env && \
    echo "NEXT_PUBLIC_MONZA_DEFAULT_CATALOG=Monza" >> .env && \
    echo "NEXT_PUBLIC_KEYCLOAK_URL=https://auth-dev.kainam.app" >> .env && \
    echo "NEXT_PUBLIC_KEYCLOAK_REALM=kainam-dev" >> .env && \
    echo "NEXT_PUBLIC_KEYCLOAK_CLIENT_ID=kainam-frontend" >> .env && \
    echo "NEXT_PUBLIC_AUTH_BYPASS=${NEXT_PUBLIC_AUTH_BYPASS}" >> .env && \
    echo "NEXT_PUBLIC_MONZA_CONNECTION_MODE=${NEXT_PUBLIC_MONZA_CONNECTION_MODE}" >> .env && \
    echo "NEXT_PUBLIC_IS_DEMO=${NEXT_PUBLIC_IS_DEMO}" >> .env && \
    echo "NEXT_PUBLIC_SENNA_URL=${NEXT_PUBLIC_SENNA_URL}" >> .env && \
    echo "NEXT_PUBLIC_LONG_MOCK_DELAY=${NEXT_PUBLIC_LONG_MOCK_DELAY}" >> .env && \
    echo "NEXT_PUBLIC_SHORT_MOCK_DELAY=${NEXT_PUBLIC_SHORT_MOCK_DELAY}" >> .env && \
    echo "NEXT_PUBLIC_KIMBALL_V2_URL=${NEXT_PUBLIC_KIMBALL_V2_URL}" >> .env && \
    echo "NEXT_PUBLIC_USE_DATASET_MOCKS=${NEXT_PUBLIC_USE_DATASET_MOCKS}" >> .env && \
    echo "NEXT_PUBLIC_DEFAULT_SCHEMA=${NEXT_PUBLIC_DEFAULT_SCHEMA}" >> .env && \
    echo "NEXT_PUBLIC_API_BASE_PATH=${NEXT_PUBLIC_API_BASE_PATH}" >> .env && \
    echo "NEXT_PUBLIC_API_TIMEOUT=${NEXT_PUBLIC_API_TIMEOUT}" >> .env && \
    echo "NEXT_PUBLIC_API_KEY=${NEXT_PUBLIC_API_KEY}" >> .env

# *** AGGRESSIVE CACHE CLEAR ***
RUN rm -rf .next/cache

# Build the Next.js app
RUN npm run build

# Stage 3: Runner - Production image
FROM node:20-alpine3.22 AS runner
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Set to production
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Copy package files and install only production dependencies
COPY package.json ./
RUN npm install --omit=dev --legacy-peer-deps --no-package-lock && npm cache clean --force

# Copy built application from builder
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.js ./
COPY --from=builder /app/.env ./.env

# Expose port 3000
EXPOSE 3000

# Start the production server using npm start
CMD ["npm", "start"]
