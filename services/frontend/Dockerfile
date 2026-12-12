# Build environment
###################
FROM node:26.13.1-alpine AS builder

# Create and set working directory
RUN mkdir /src
WORKDIR /src

# Add `/usr/src/app/node_modules/.bin` to $PATH
ENV PATH=/src/node_modules/.bin:$PATH

# Install and cache app dependencies
RUN apk add --no-cache git
COPY package*.json /src/
# Using --legacy-peer-deps because Material-UI v4 doesn't officially support React 18
# See: https://github.com/mui-org/material-ui/issues/24727
RUN npm ci --prefer-offline --no-audit --legacy-peer-deps
# Copy in source files
COPY . /src

# Build app
RUN npm run build

# Production environment
########################
# Pinned exact (not the floating 1.31-alpine) to carry the fix for
# CVE-2026-123007 — an HTTP/2 integer underflow leading to RCE, affecting nginx
# mainline 1.31.0-1.31.8, fixed in 1.31.9. (Our config does not enable http2, so
# we are not believed exposed, but this keeps the base image on the patched release.)
FROM nginx:1.31.10-alpine
ARG BUILD_DATE
ARG BUILD_REF
# This can be used for sanity checking images
# during development
ENV BUILD_DATE=${BUILD_DATE}

# Install/upgrade to the latest ca-certificates bundle so the distrusted
# eMudhra/emSign roots are absent from the runtime trust store
# (CVE-2026-111943). `apk add --upgrade` installs-or-upgrades (plain
# `apk upgrade <pkg>` errors when the package isn't already present).
RUN apk add --no-cache --upgrade ca-certificates ca-certificates-bundle

EXPOSE 3000
COPY --from=builder /src/build /usr/share/nginx/html/

CMD ["nginx", "-g", "daemon off;"]

LABEL org.opencontainers.image.created="${BUILD_DATE}" \
      org.opencontainers.image.title="ctmd-frontend" \
      org.opencontainers.image.authors="RENCI" \
      org.opencontainers.image.source="https://github.com/renci/ctmd-dashboard" \
      org.opencontainers.image.revision="${BUILD_REF}" \
      org.opencontainers.image.vendor="RENCI - Renaissance Computing Institute"