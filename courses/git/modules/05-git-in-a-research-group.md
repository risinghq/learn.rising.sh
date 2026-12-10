# 5. Git in a research group

The earlier modules apply to any code. This one covers the problems of a lab or
a simulation group: large data, notebooks, binaries, and the exact version of
the code that produced a figure.

## Large data

Git stores every version of every file in full. A 2 GB file that changes ten
times takes up to 20 GB in every clone, forever. Deleting it in a new commit
does not help, because it stays in the history.

Decide where each thing goes:

| What                                       | Where                               |
| ------------------------------------------ | ----------------------------------- |
| code, configuration, analysis scripts      | git                                 |
| small test data (a few MB)                 | git                                 |
| raw data from an experiment                | group storage, Zenodo, a bucket     |
| results the code regenerates               | nowhere, or as a published artefact |
| compiled binaries (`a.out`, `*.o`, `*.so`) | nowhere, they get compiled          |

If you need to version data next to the code:

- **Git LFS** stores a small pointer in git and uploads the file to another
  server. It suits medium-sized files that change rarely. GitHub charges for
  storage above the free quota.
- **DVC** stores a `.dvc` file with the hash of the data in git, and the data in
  a remote you choose: a group disk, S3 or Google Drive. It also describes the
  pipeline from raw data to results.
- **Zenodo** gives a published dataset a DOI. Cite the DOI in the repository's
  `readme.md`.

Check which objects weigh the most in a repository:

```sh
git rev-list --objects --all \
  | git cat-file --batch-check='%(objecttype) %(objectname) %(objectsize) %(rest)' \
  | sort -k3 -n | tail
```

If the large file is already in the history, the history has to be rewritten.
Challenge 07 does it with `git filter-branch`, which ships with git. For a real
repository use `git filter-repo`, which is faster and safer, and install it
separately. After the rewrite, every collaborator has to clone again.

## Notebooks

An `.ipynb` file is JSON holding the code, the outputs and the images in base64.
A notebook diff is unreadable, and two people who run the same cell create a
conflict.

- **nbstripout** removes the outputs before each commit:

  ```sh
  pip install nbstripout
  nbstripout --install
  ```

  It installs itself as a git filter in `.git/config`. See it with
  `git config --list --local`.

- **jupytext** keeps a copy of the notebook as `.py` or `.md`. That copy has
  readable diffs, and it is the one you review in a pull request.

Move code you use in more than one notebook into a Python module. The notebook
stays for exploring and for making figures.

## The version that produced a result

A paper cites a figure. Two years later a referee asks how you made it. You need
the exact commit.

```sh
git tag -a paper-prd-2026 -m "Version used in the paper submitted to PRD"
git push origin paper-prd-2026
```

An annotated tag is an object with an author, a date and a message. Look at it
with `git cat-file -p paper-prd-2026`.

Write the version into every result:

```python
import subprocess

version = subprocess.run(
    ["git", "describe", "--tags", "--dirty", "--always"],
    capture_output=True,
    text=True,
    check=True,
).stdout.strip()
# store version in the output file's metadata or on the figure
```

`git describe` gives something like `paper-prd-2026-3-g1a2b3c4-dirty`: three
commits after the tag, at commit `1a2b3c4`, with uncommitted changes. If you see
`-dirty` on a final result, nobody can reproduce that result.

## Code shared between groups

- A library that several projects use goes in its own repository, with versions
  and tags. The projects install it with their package manager.
- Avoid copying directories between repositories. The copies drift apart within
  weeks.
- Git submodules work, but every collaborator has to remember
  `git submodule update --init`. Use them only when there is no package manager.

## Branches in a group

A research group needs little: `main` always works, each change goes in a short
branch that lives for days, and published results carry a tag. Models like
git-flow add `develop`, `release` and `hotfix` branches for products with
several maintained versions. Analysis code almost never needs them.

Push your branch early, even unfinished. A branch on GitHub costs nothing and
nobody reads it as final. Weeks of work only on your laptop hide your progress
and are lost if the disk fails. Open the pull request as a draft to ask for
feedback before you finish.

## Code review

A pull request is a place to ask questions before the code enters `main`. In a
physics group it is where:

- someone else checks the units and the signs;
- you make sure the analysis does not depend on a path on your laptop;
- the test with small data passes in GitHub Actions.

As the author:

- Write the context, the goal and how you verified the change in the
  description. The reviewer was not inside your head.
- Read your own diff on GitHub before you ask for review. That is where the
  forgotten `print` calls show up.
- Send small pull requests. A hundred lines get a real review. Two thousand get
  approved unread.
- You own the intent of the change. If a comment does not convince you, explain
  why.

As the reviewer, ask instead of ordering: "why do we divide by `N-1` here?"
opens a conversation that "this is wrong" closes.

## Exercises

- 5.1: mark the commit behind a paper with an annotated tag.
- 5.2: find the commit and the release that made an old result.

## Challenge

- 07: a colleague committed 3 MB of data and a compiled binary. Remove them from
  the whole history and make sure it does not happen again.
