# Share work through a remote

The directory has two repositories. `server.git` is a bare repository that
stands in for GitHub. `you` is your clone of it. Work inside `you`.

Before you started today, you pushed the branch `fit`. Then you committed
`Plot the spectrum` on `main` and did not push it. Meanwhile, Grace pushed a
commit to `main` and another one to `fit`. Your clone does not know yet.

Publish your work:

- The server's `main` gets your plot commit on top of Grace's commit, with no
  merge commit.
- The server's `fit` starts at the new `main` and keeps Grace's commit on top of
  yours.
- Your `main` and `fit` match the server's.

Start with:

```sh
rising pull git/09
cd 09-shared-remote/you
```

Run `rising test` to check your work. If you are stuck, `rising hint` prints
hints.
