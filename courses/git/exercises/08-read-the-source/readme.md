# Read git's source

The answers are not in the documentation. They are in git's source code. Clone
the version the course uses:

```sh
git clone --depth 1 --branch v2.53.0 https://github.com/git/git ~/git-source
```

Then create the challenge and fill in `answers.txt`:

```sh
rising pull git/08
cd 08-read-the-source
```

Run `rising test` to check your answers. If you are stuck, `rising hint` prints
hints.
