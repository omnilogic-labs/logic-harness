#!/bin/sh
set -eu
cd "$(dirname "$0")/.."

if [ "$(uname -sm)" != "Linux x86_64" ] || ! getconf GNU_LIBC_VERSION >/dev/null 2>&1; then
  echo "Build the Desk Linux archive on x86-64 Linux with glibc." >&2
  exit 1
fi

mkdir -p dist
stage=$(mktemp -d "$PWD/dist/.desk-XXXXXX")
trap 'rm -rf "$stage"' EXIT
name=logic-desk-linux-x64

export OPENCODE_VERSION="$(bun -p 'require("./package.json").version')-logic.1"
export OPENCODE_CHANNEL=logic OPENCODE_TARGET=linux-x64
bun run --cwd packages/cli build --single --skip-install --outdir="$stage/build"

mkdir -p "$stage/$name/libexec"
cp logic-desk desk LICENSE README.md "$stage/$name/"
cp "$stage/build/cli-linux-x64/bin/opencode" "$stage/$name/libexec/desk"
tar -C "$stage" -czf "$stage/$name.tar.gz" "$name"
mv "$stage/$name.tar.gz" dist/
cd dist
sha256sum "$name.tar.gz" > "$name.tar.gz.sha256"
echo "Created dist/$name.tar.gz and dist/$name.tar.gz.sha256"
