#!/bin/sh
set -eu

if ! command -v node >/dev/null 2>&1 || [ "$(node -p "process.versions.node.split('.')[0]" 2>/dev/null || echo 0)" -lt 24 ]; then
	echo "build.sh requires Node.js 24 or newer. nvm use 24. Current version: $(node -v 2>/dev/null || echo missing)" >&2
	exit 1
fi

# Keep the workspace on Yarn Classic because lockfiles/scripts were authored for v1.
if command -v corepack >/dev/null 2>&1; then
	corepack enable >/dev/null 2>&1 || true
	corepack prepare yarn@1.22.22 --activate >/dev/null
	corepack yarn workspace @cedalo/management-center-frontend run build
elif command -v npx >/dev/null 2>&1; then
	npx --yes corepack@latest prepare yarn@1.22.22 --activate >/dev/null
	npx --yes corepack@latest yarn workspace @cedalo/management-center-frontend run build
else
	echo "build.sh could not find corepack or npx to run Yarn Classic." >&2
	exit 1
fi

docker build \
	--build-arg CEDALO_MC_BUILD_DATE="$(date)" \
	--build-arg CEDALO_MC_BUILD_NUMBER="$(date '+%s')" \
	-t cedalo/management-center:dev .
