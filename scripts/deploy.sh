#!/usr/bin/env bash
# Simulated deployment: packages the release and "installs" it in the environment.
set -euo pipefail
ENVIRONMENT="${1:?environment}"
VERSION="${APP_VERSION:?APP_VERSION}"
echo "Packaging salas-api ${VERSION}"
tar -czf "/tmp/salas-api-${VERSION}.tar.gz" src package.json
echo "Uploading to the ${ENVIRONMENT} registry (simulated)"
echo "Rolling out 2 replicas in ${ENVIRONMENT} (simulated)"
for replica in 1 2; do sleep 2; echo "  replica ${replica}/2 ready"; done
echo "salas-api ${VERSION} deployed to ${ENVIRONMENT}"
