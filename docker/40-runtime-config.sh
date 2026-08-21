#!/bin/sh
set -eu

API_PUBLIC_URL="${API_PUBLIC_URL:-/backend}"
PORTAL_PUBLIC_URL="${PORTAL_PUBLIC_URL:-}"
export API_PUBLIC_URL PORTAL_PUBLIC_URL

envsubst '${API_PUBLIC_URL} ${PORTAL_PUBLIC_URL}' \
  < /opt/hulw/runtime-config.template.js \
  > /usr/share/nginx/html/runtime-config.js
