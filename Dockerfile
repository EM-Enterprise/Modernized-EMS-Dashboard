# First Step - Install Packages in seperate step for caching purposes.
FROM --platform=$BUILDPLATFORM node:24.22.1-alpine AS package-installer
WORKDIR /app

COPY package.json .
COPY pnpm-lock.yaml .
COPY pnpm-workspace.yaml .npmrc ./

RUN corepack enable
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc pnpm i --frozen-lockfile

# Second Step - Build the application
FROM --platform=$BUILDPLATFORM node:24.22.1-alpine AS builder

WORKDIR /app

COPY --from=package-installer /app/node_modules /app/node_modules
COPY . .

# Public variables are compiled into browser assets; server secrets are runtime-only.
ARG NEXT_PUBLIC_BASE_URL
ARG NEXT_PUBLIC_MODE=production

RUN npm run build

# Final Stage: Run the Application
FROM node:24.22.1-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

# Install Infisical CLI
RUN apk add --no-cache bash wget sudo ca-certificates \
    && wget -qO /tmp/infisical-setup.sh \
        'https://artifacts-cli.infisical.com/setup.apk.sh' \
    && sh /tmp/infisical-setup.sh \
    && apk add --no-cache infisical \
    && rm -f /tmp/infisical-setup.sh

# Postbuild includes public and .next/static
# in the standalone directory.
COPY --from=builder /app/.next/standalone ./

# Configure Infisical entrypoint
COPY infisical-entrypoint.sh /usr/local/bin/infisical-entrypoint.sh
RUN sed -i 's/\r$//' /usr/local/bin/infisical-entrypoint.sh \
    && chmod +x /usr/local/bin/infisical-entrypoint.sh

EXPOSE 3000

ENTRYPOINT ["/bin/sh", "/usr/local/bin/infisical-entrypoint.sh"]

CMD ["node", "server.js"]
