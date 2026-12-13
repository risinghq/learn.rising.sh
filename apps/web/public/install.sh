#!/bin/sh
# Installs `rising`, or updates it to the build the site serves now:
#
#   curl -fsSL https://learn.rising.sh/install.sh | sh
#
# RISING_BIN names the folder, ~/.local/bin by default. RISING_SITE points at
# another copy of the site, as it does for `rising`. `mise run build:dl` writes
# the binaries this script downloads.
set -eu

es=
case "${LC_ALL:-${LANG:-}}" in es*) es=1 ;; esac
say() {
	if [ -n "$es" ]; then echo "$2"; else echo "$1"; fi
}

system="$(uname -s) $(uname -m)"
case $system in
"Linux x86_64") target=linux-x64 ;;
"Linux aarch64" | "Linux arm64") target=linux-arm64 ;;
"Darwin x86_64") target=darwin-x64 ;;
"Darwin arm64") target=darwin-arm64 ;;
*)
	say "rising has no build for $system. On Windows, run this command inside WSL." \
		"rising no tiene versión para $system. En Windows, ejecuta este comando dentro de WSL." >&2
	exit 1
	;;
esac

bin=${RISING_BIN:-$HOME/.local/bin}
mkdir -p "$bin"
# The download lands next to the target, so the rename that replaces it is atomic.
part=$(mktemp "$bin/.rising.XXXXXX")
trap 'rm -f "$part"' EXIT
curl -fsSL "${RISING_SITE:-https://learn.rising.sh}/dl/rising-$target" -o "$part"
chmod 755 "$part"
mv "$part" "$bin/rising"
trap - EXIT

say "rising is installed in $bin/rising." "rising está instalado en $bin/rising."
case ":$PATH:" in
*":$bin:"*) ;;
*)
	say "Add $bin to your PATH to run it as rising." \
		"Añade $bin a tu PATH para ejecutarlo como rising."
	;;
esac
