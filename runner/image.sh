#!/usr/bin/env bash
# Build the grading image of one course and print its tag.
#
#   runner/image.sh COURSE
#
# COURSE is an unpacked course, as `rising` installs it. The image is named after the course's
# environment, <slug>-<runtime hash>, so courses that share nothing share no image and a new lock
# makes a new one. RISING names the `rising` binary to put in it, apps/cli/dist/rising by default; it
# must be a Linux x64 build.
set -euo pipefail

root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
course=$1
rising=${RISING:-$root/apps/cli/dist/rising}

slug=$(jq -r .slug "$course/course.json")
runtime=$(jq -r .runtime "$course/course.json")
if [[ $runtime == null ]]; then
	echo "image.sh: $slug has no runtime, so it is graded on the learner's machine only" >&2
	exit 1
fi
if [[ ! -f $course/runtime/uv.lock ]]; then
	echo "image.sh: $slug's runtime is not a uv project; no runner image builds it yet" >&2
	exit 1
fi

context=$(mktemp -d)
trap 'rm -rf "$context"' EXIT
cp -R "$course/runtime" "$context/runtime"
cp "$rising" "$context/rising"
cp "$root/runner/grade" "$context/grade"
chmod 755 "$context/rising" "$context/grade"

tag=rising-runner:$slug-$runtime
uv_version=$(uv --version | cut -d' ' -f2)
docker build --quiet --platform linux/amd64 \
	--build-arg "ENV_NAME=$slug-$runtime" --build-arg "UV_VERSION=$uv_version" \
	-f "$root/runner/python.Dockerfile" -t "$tag" "$context" >/dev/null
echo "$tag"
