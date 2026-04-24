#!/bin/sh -e
export NODE_OPTIONS=--max-old-space-size=4096
yarn workspace @cedalo/management-center-frontend run build
docker build --build-arg CEDALO_MC_BUILD_DATE="$(date)" --build-arg CEDALO_MC_BUILD_NUMBER="$(date '+%s')" -t cedalo/management-center:dev .
