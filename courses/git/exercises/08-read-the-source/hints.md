# Hints: read git's source

- `git grep -n format_object_header` inside the clone finds every use.
- Each command lives in `builtin/NAME.c` and starts at `cmd_NAME`. For example,
  `git reset` starts at `cmd_reset` in `builtin/reset.c`.
- You do not need to understand the whole file. Find the variable you care about
  and follow where its value comes from.
- Confirm what you read with an experiment. Answer 1 also comes out of
  `git hash-object -t tree /dev/null`.
- The variable in question 2 is not defined in `object-file.c`. Use
  `git grep -n 'zlib_compression_level ='` to find where it starts. Then look at
  the first two bytes of a loose object with `xxd`: zlib writes them from the
  compression level.
- For question 4, sign a commit with `git commit -S` and look at it with
  `git cat-file -p HEAD`.
