#!/bin/sh
# Combine two tested downloads without rewriting either compiled Bun executable.
set -eu
unset CDPATH
cd "$(dirname "$0")/.."
if [ "$(uname -s)" != Darwin ]; then
  echo "Combine the Mac downloads on macOS." >&2
  exit 1
fi

name=logic-desk-macos
stage=$(mktemp -d "$PWD/dist/.desk-mac-XXXXXX")
trap 'rm -rf "$stage"' EXIT
for arch in arm64 x64; do
  zip="$name-$arch.zip"
  (cd dist && shasum -a 256 "$zip" | cmp - "$zip.sha256")
  ditto -x -k "dist/$zip" "$stage"
  binary="$stage/$name-$arch/libexec/desk"
  cpu=$arch
  if [ "$arch" = x64 ]; then cpu=x86_64; fi
  lipo "$binary" -verify_arch "$cpu"
  codesign --verify --strict "$binary"
done

folder="$stage/$name"
mv "$stage/$name-arm64" "$folder"
mv "$folder/libexec/desk" "$folder/libexec/desk-arm64"
mv "$stage/$name-x64/libexec/desk" "$folder/libexec/desk-x64"
cp script/desk-macos "$folder/libexec/desk"
chmod 755 "$folder/libexec/desk"

cd "$stage"
ditto -c -k --keepParent "$name" "$name.zip"
shasum -a 256 "$name.zip" > "$name.zip.sha256"
mv "$name.zip" "$name.zip.sha256" ..
echo "Created dist/$name.zip and dist/$name.zip.sha256"
