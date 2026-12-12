#!/usr/bin/env bash
# Build the grading image of one course, as the deploy builds it, and print its tag.
#
#   runner/image.sh SLUG
#
# SLUG is a folder under courses/. app/images.ts names the image <slug>-<runtime hash> and gives
# its build arguments. RISING is the `rising` binary to put in the image, relative to the
# repository root: cli/dist/rising by default, which must be a Linux x64 build.
set -euo pipefail

root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
slug=$1
rising=${RISING:-cli/dist/rising}

read -r key runtime < <(bun "$root/app/images.ts" | awk -v slug="$slug" '$2 == slug { print $1, $3 }') || true
if [[ -z ${key:-} ]]; then
	echo "image.sh: $slug has no uv runtime, so no runner image grades it" >&2
	exit 1
fi

tag=rising-runner:$key
docker build --quiet --platform linux/amd64 \
	--build-arg "COURSE=$slug" --build-arg "RUNTIME=$runtime" --build-arg "RISING=$rising" \
	-f "$root/runner/python.Dockerfile" -t "$tag" "$root" >/dev/null
echo "$tag"
