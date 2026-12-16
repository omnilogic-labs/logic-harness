#!/bin/sh
# Keep direct invocations of the original Linux packer working.
set -eu
cd "$(dirname "$0")/.."
exec bun run pack:desk
