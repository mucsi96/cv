#!/usr/bin/env bash
# Installs the pinned toolchain: Typst (if missing) and the Inter font files.
# Idempotent. Fonts go to ./fonts (gitignored); Typst goes to ~/.local/bin.
set -euo pipefail

TYPST_VERSION="0.15.1"
INTER_VERSION="4.1"
INTER_STYLES=(Regular Italic Medium SemiBold Bold)

root="$(cd "$(dirname "$0")/.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

if [ ! -f "$root/fonts/Inter-Regular.ttf" ] || [ "$(cat "$root/fonts/.version" 2>/dev/null)" != "$INTER_VERSION" ]; then
  echo "Fetching Inter $INTER_VERSION"
  curl -fsSL -o "$tmp/inter.zip" "https://github.com/rsms/inter/releases/download/v$INTER_VERSION/Inter-$INTER_VERSION.zip"
  mkdir -p "$root/fonts"
  for style in "${INTER_STYLES[@]}"; do
    unzip -qjo "$tmp/inter.zip" "extras/ttf/Inter-$style.ttf" -d "$root/fonts"
  done
  unzip -qjo "$tmp/inter.zip" "LICENSE.txt" -d "$root/fonts"
  echo "$INTER_VERSION" > "$root/fonts/.version"
fi

if ! command -v typst >/dev/null 2>&1; then
  case "$(uname -s)-$(uname -m)" in
    Linux-x86_64) target="x86_64-unknown-linux-musl" ;;
    Linux-aarch64) target="aarch64-unknown-linux-musl" ;;
    Darwin-x86_64) target="x86_64-apple-darwin" ;;
    Darwin-arm64) target="aarch64-apple-darwin" ;;
    *) echo "Install Typst $TYPST_VERSION manually: https://github.com/typst/typst/releases" >&2; exit 1 ;;
  esac
  echo "Installing Typst $TYPST_VERSION to ~/.local/bin"
  curl -fsSL -o "$tmp/typst.tar.xz" "https://github.com/typst/typst/releases/download/v$TYPST_VERSION/typst-$target.tar.xz"
  tar -xJf "$tmp/typst.tar.xz" -C "$tmp"
  mkdir -p "$HOME/.local/bin"
  cp "$tmp/typst-$target/typst" "$HOME/.local/bin/typst"
  command -v typst >/dev/null 2>&1 || echo "Add ~/.local/bin to your PATH."
fi

echo "Toolchain ready."
