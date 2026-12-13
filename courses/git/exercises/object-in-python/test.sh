set -uo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/../../support/lib.sh"

python=$("$(python_cmd)" -c 'import sys; print(sys.executable)')
scratch=$(mktemp -d)
trap 'rm -rf "$scratch"' EXIT

# blob.py runs with a PATH that holds only Python, so it cannot call git.
mkdir "$scratch/bin"
ln -s "$python" "$scratch/bin/python"

try() {
	local label=$1 file=$2 expected printed
	expected=$(git hash-object "$file")
	rm -f ".git/objects/${expected:0:2}/${expected:2}"
	printed=$(PATH="$scratch/bin" python blob.py "$file" 2>&1 | tail -n 1)
	if [ "$printed" != "$expected" ]; then
		fail "$label: blob.py printed '$printed' and git computes $expected"
		return
	fi
	if ! git cat-file -p "$expected" 2>/dev/null | cmp -s - "$file"; then
		fail "$label: git cannot read the object you wrote"
		return
	fi
	pass "$label: $expected"
}

printf 'hello world\n' >"$scratch/text"
: >"$scratch/empty"
"$python" -c 'import sys; sys.stdout.buffer.write(bytes(range(256)) * 40)' >"$scratch/binary"

try "text" "$scratch/text"
try "empty file" "$scratch/empty"
try "10 KB binary" "$scratch/binary"

verdict
