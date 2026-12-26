# Connect to a remote

The directory has two repositories. `server.git` is a bare repository that
stands in for GitHub. `you` is a copy of the project that a colleague gave you
on a USB stick, so it knows no remote. Work inside `you`.

Since that copy was made, Grace pushed a commit to the server's `main`. You have
a commit of your own on the branch `plot`.

- Add the server as the remote `origin`.
- Bring your `main` up to the server's `main`.
- Push `plot` to the server, so that your `plot` follows `origin/plot`.
- Leave the server's `main` as it is.
