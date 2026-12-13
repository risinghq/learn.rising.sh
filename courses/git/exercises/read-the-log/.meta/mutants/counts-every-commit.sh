set -euo pipefail

last_spectrum=$(git log -1 --format=%h)
tidy=$(git log --format=%h --grep='^Tidy up the plot labels$')
tidied_file=$(git show --name-only --format= "$tidy")
fit_commits=$(git rev-list --count HEAD)

printf '1=%s\n2=%s\n3=%s\n' "$last_spectrum" "$tidied_file" "$fit_commits" >answers.txt
