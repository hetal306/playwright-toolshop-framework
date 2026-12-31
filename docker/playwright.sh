#!/usr/bin/env bash
# Runs a command in Microsoft's Playwright image: browsers, their Linux packages and fonts are already in it.
#   docker/playwright.sh npx playwright test --project=firefox
#   docker/playwright.sh pull        only download the image
set -euo pipefail
cd "$(dirname "$0")/.."

# The image must have the same version as the installed Playwright, otherwise the browsers are not found.
version=$(node -p "require('@playwright/test/package.json').version")
image="mcr.microsoft.com/playwright:v${version}-resolute"

if [[ "${1:-}" == pull ]]; then
  exec docker pull --quiet "$image"
fi

# Host network: Toolshop's UI calls its API at localhost:8091, so the browser must see the same localhost.
# Same path inside and outside: file paths in the test reports stay valid.
exec docker run --rm --init --ipc=host --network=host \
  --volume "$PWD:$PWD" --workdir "$PWD" \
  --env CI --env BASE_URL --env API_URL \
  "$image" "$@"
