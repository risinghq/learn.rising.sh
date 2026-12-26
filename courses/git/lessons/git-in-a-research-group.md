# Git in a research group

A new student clones the group's repository. It takes twenty minutes, because
someone once committed the raw data. Their first merge conflicts inside a
notebook, in a line of base64. Then they ask which version of the script made
figure 3, and nobody knows. No single command fixes this. This lesson covers the
habits that prevent it, and how to repair the first problem when it is too late.

## Large data

Guess first. You commit a 20 MB file of random bytes by mistake. The next commit
deletes it. How much does a colleague download when they clone?

1. Almost nothing, because the file is deleted.
2. About 20 MB.
3. About 40 MB, one copy for each commit.

<details data-answer="2">
<summary>Result</summary>

The second. The deleted file is not in the folder they get, but it is still in
the history, and a clone brings the history.

</details>

Git keeps every version of every file, and every clone downloads all of them.
When it packs the repository, it stores a version as a delta against a similar
one. That works when a change touches a few bytes, as it does in text. It fails
for compressed files, and `.png`, `.xlsx` and `.npz` are compressed too: one
changed value rewrites most of the bytes after it, so the delta is about as
large as the file.

We measured it on a CSV of 40,000 rows, 1.33 MB, which zlib packs to 574 KB.
Each commit changed 1% of the rows. After `git gc --aggressive`, the history
grew about 12 KB per commit. The same file committed as `.csv.gz` grew 574 KB
per commit, the full file every time: 11.5 MB after 20 commits against 0.8 MB.

```figure
repo-size
```

The delta grows with the share of rows that change: about 117 KB per commit at
10%. Near half the rows, the plain file costs as much as the compressed one.
Data that is regenerated wholesale on every run is that case.

A 2 GB file that changes ten times can take 20 GB in every clone, forever.
Deleting it in a new commit does not help, because it stays in the history.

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
The large-data exercise does it with `git filter-branch`, which ships with git.
For a real repository use `git filter-repo`, which is faster and safer, and
install it separately. After the rewrite, every collaborator has to clone again.

Where large data goes wrong:

- **An old clone pushes the file back.** The rewrite changes every commit hash
  after the file. A colleague who did not clone again still has the old commits,
  and their next push of an old branch restores the file.
- **`.gitignore` does not untrack a file.** It only hides untracked files. A
  file already committed stays tracked until `git rm --cached FILE`.
- **GitHub refuses a push with a file over 100 MB.** It warns above 50 MB. The
  commit is already local by then, so the file has to come out of the local
  history before the push goes through.
- **A clone without Git LFS gets pointers.** Without `git lfs install`, the
  checkout holds a text file of about 130 bytes in place of the data. The
  analysis code then fails to parse it, or worse, reads it as an empty dataset.

```exercise
large-data
```

## What `git status` costs

You copy a repository to another disk, and `git status` is suddenly slow. The
index is the reason. For every file it keeps the size and the modification time
git saw the last time it read the file. `git status` compares those with the
file system and reads only the files that look different. A copy, an unpacked
archive or a sync tool can change every modification time at once.

On git's own source (4,691 files, 46.6 MB) the numbers were these:

| Situation                                | First run | Next run |
| ---------------------------------------- | --------- | -------- |
| every modification time changed          | 0.29 s    | 0.02 s   |
| the same, with `git --no-optional-locks` | 0.28 s    | 0.26 s   |

On the first run git reads all 46.6 MB to learn that nothing changed. Then it
writes the new times into the index, so the next run is quick again.

`--no-optional-locks` skips that write, so git reads everything every time.
Tools that check the status in the background use it to stay out of your way. If
your editor or your prompt stays slow after a copy, run a plain `git status`
once.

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
with `git cat-file -p paper-prd-2026`. Without `-a` or `-m` you get a
lightweight tag, which is only a name for a commit, and a plain `git describe`
skips it. `git push` does not send tags, so push each one by name.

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

```exercise
tag-a-release
which-version
```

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
