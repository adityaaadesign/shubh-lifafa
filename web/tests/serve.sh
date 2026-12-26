#!/bin/sh
# A copy of the site that talks to the test backend, on http://localhost:5191. Needs sh tests/backend.sh running.
cd "$(dirname "$0")/.." && NEXT_PUBLIC_EMU=1 NEXT_TELEMETRY_DISABLED=1 npx next build && NEXT_PUBLIC_EMU=1 exec npx next start -p 5191
