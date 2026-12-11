
#!/bin/sh

set -eu

# Validate required configuration
: "${INFISICAL_DOMAIN:?INFISICAL_DOMAIN is required}"
: "${INFISICAL_CLIENT_ID:?INFISICAL_CLIENT_ID is required}"
: "${INFISICAL_CLIENT_SECRET:?INFISICAL_CLIENT_SECRET is required}"
: "${INFISICAL_PROJECT_ID_1:?INFISICAL_PROJECT_ID_1 is required}"
: "${INFISICAL_PROJECT_ID_2:?INFISICAL_PROJECT_ID_2 is required}"

# Default configuration
INFISICAL_ENV="${INFISICAL_ENV:-prod}"
INFISICAL_SECRET_PATH="${INFISICAL_SECRET_PATH:-/}"

echo "[Infisical] Authenticating with Machine Identity..."

# Obtain a fresh access token
INFISICAL_TOKEN=$(infisical login \
    --method=universal-auth \
    --client-id="${INFISICAL_CLIENT_ID}" \
    --client-secret="${INFISICAL_CLIENT_SECRET}" \
    --silent \
    --plain)

export INFISICAL_TOKEN

# Avoid passing long-lived credentials to the application
unset INFISICAL_CLIENT_ID
unset INFISICAL_CLIENT_SECRET

echo "[Infisical] Authentication successful."
echo "[Infisical] Loading secrets from both projects..."
echo "[Infisical] Environment: ${INFISICAL_ENV}"

# Combine secrets from both projects and start the application
exec infisical run \
    --projectId="${INFISICAL_PROJECT_ID_1}" \
    --env="${INFISICAL_ENV}" \
    --path="${INFISICAL_SECRET_PATH}" \
    -- infisical run \
        --projectId="${INFISICAL_PROJECT_ID_2}" \
        --env="${INFISICAL_ENV}" \
        --path="${INFISICAL_SECRET_PATH}" \
        -- sh -c 'unset INFISICAL_TOKEN; exec "$@"' sh "$@"
