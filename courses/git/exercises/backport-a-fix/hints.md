# Hints: bring one fix to the paper's branch

- A merge would bring every commit of `main`. You need a copy of one.
- Find it with `git log --oneline main`, and look at what it changes with
  `git show`.
- The copy lands on the branch you are on, so switch first. `-x` adds the
  original's hash to the message.
