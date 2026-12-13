set -euo pipefail
mkdir -p "$1"
cat >"$1/answers.txt" <<'TXT'
# Answer after each = sign. Read the source of git v2.53.0.

# 1. hash.c stores the empty tree as 20 bytes. Write that hash in hexadecimal.
1=

# 2. object-file.c compresses loose objects with git_deflate_init. If you have
#    not changed core.looseCompression, which zlib level does it use? Write the
#    name of the C constant.
2=

# 3. builtin/reset.c: git reset --soft fails during a merge with conflicts.
#    Which function stops it?
3=

# 4. commit.c: which header does git add to a commit signed with SHA-1?
4=
TXT
