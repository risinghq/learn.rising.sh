# Hints: trace a pull

- Each `run_command:` line in the trace is a process git started. Read them in
  order: fetching comes first, and what pull does with the result comes last.
- The trace may show `git maintenance` after the fetch and after the merge. It
  keeps the repository tidy and is not part of joining the work.
- One fetch received the commits on `main` and the 120 files on `samples`,
  because `git pull` fetches every branch of the remote.
- In the clone of git, `git grep -n unpack_limit -- fetch-pack.c` shows the
  default and the line that compares it with the number of objects.
- `git grep -n '"trace: built-in' -- '*.c'` finds the line that prints it.
  Scroll up to the start of the function that holds it.
