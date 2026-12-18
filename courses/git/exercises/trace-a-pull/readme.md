# Trace a pull

`server.git` stands in for GitHub, and `you` is your clone of it. Since you
cloned, Grace pushed three commits to `main` and a branch `samples` with 120
data files.

Pull them with the trace on, and read what git ran:

```sh
cd you
GIT_TRACE=1 git pull
```

The trace answers the first two questions in `answers.txt`. git's source answers
the other two. Use the clone of v2.53.0 from the reading-git-source lesson.
