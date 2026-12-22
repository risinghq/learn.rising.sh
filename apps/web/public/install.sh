#!/bin/sh
# Installs `rising`, or updates it to the build the site serves now:
#
#   curl -fsSL https://learn.rising.sh/install.sh | sh
#
# RISING_BIN names the folder, ~/.local/bin by default. RISING_VERSION, such as
# 0.0.1, installs that release from GitHub instead. RISING_SITE points at
# another copy of the site, as it does for `rising`. `mise run build:dl` writes
# the binaries this script downloads.
set -eu

system="$(uname -s) $(uname -m)"
case $system in
"Linux x86_64") target=linux-x64 ;;
"Linux aarch64" | "Linux arm64") target=linux-arm64 ;;
"Darwin x86_64") target=darwin-x64 ;;
"Darwin arm64") target=darwin-arm64 ;;
*)
	echo "rising has no build for $system. On Windows, run this command inside WSL." >&2
	exit 1
	;;
esac

bin=${RISING_BIN:-$HOME/.local/bin}
mkdir -p "$bin"
# The download lands next to the target, so the rename that replaces it is atomic.
part=$(mktemp "$bin/.rising.XXXXXX")
trap 'rm -f "$part"' EXIT
if [ -n "${RISING_VERSION:-}" ]; then
	url="https://github.com/risinghq/learn.rising.sh/releases/download/v${RISING_VERSION#v}/rising-$target"
else
	url="${RISING_SITE:-https://learn.rising.sh}/dl/rising-$target"
fi
curl -fsSL "$url" -o "$part"
chmod 755 "$part"
mv "$part" "$bin/rising"
trap - EXIT

echo "rising is installed in $bin/rising."
case ":$PATH:" in
*":$bin:"*) exit ;;
esac

# Terminal on macOS opens login shells, where bash does not read ~/.bashrc.
case "$system ${SHELL:-}" in
*/zsh) profile=.zshrc ;;
Darwin*/bash) profile=.bash_profile ;;
*/bash) profile=.bashrc ;;
*) profile=.profile ;;
esac
case ${SHELL:-} in
*/fish) add="fish_add_path '$bin'" ;;
*) add="echo 'export PATH=\"$bin:\$PATH\"' >> ~/$profile && . ~/$profile" ;;
esac
echo "$bin is not on your PATH. To run rising by its name, run this once:"
echo
echo "  $add"
