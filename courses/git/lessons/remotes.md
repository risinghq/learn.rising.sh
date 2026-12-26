# Remotes and GitHub

`git status` says "Your branch is up to date with 'origin/main'". You push, and
the server refuses, because a colleague pushed an hour ago. The status was not
broken. It compared your branch with the last thing your clone heard from the
server, and that was yesterday. This lesson shows what your clone knows about
other repositories, and when it learns more.

## A remote is another repository

A remote is a name for another repository, and an address. The address can be on
GitHub, but it can also be a folder. Make a stand-in for GitHub on your own
disk:

```sh
git init --bare server.git      # a repository with no working tree
git init you && cd you
git commit --allow-empty -m "Start"
git remote add origin ../server.git
git remote -v
git push -u origin main
```

```text
origin	../server.git (fetch)
origin	../server.git (push)
```

`origin` is a habit, not a keyword. `git clone` gives that name to the address
you cloned from. `-u` records that your `main` follows `origin/main`, so later a
plain `git push` or `git pull` knows where to go. The setup's
`push.autoSetupRemote` does the same on the first push of any branch.

For a repository you already have on your laptop, `gh` creates the one on
GitHub, adds it as `origin` and pushes:

```sh
gh repo create spectrum --private --source=. --push
```

## What a fetch moves

Guess first. Grace pushed one commit to `main`. You run `git fetch`. What
changes in your clone?

1. Your `main` and your files.
2. Your `main`, but not your files.
3. Only `origin/main`.

<details data-answer="3">
<summary>Result</summary>

The third. The new commit is in your `.git/objects`, and `origin/main` points to
it. Your branch and your files are as you left them.

</details>

`origin/main` is a remote-tracking branch: your clone's note of where `main` was
on the server the last time they talked. A fetch or a push updates it. Nothing
else does, so it can be days old. After the fetch, the log shows both:

```text
* 5a3f0c5 (origin/main) Write down the units
* 21014a1 (HEAD -> main) Add the fit
```

Now `git status` can say you are one commit behind. Look at what arrived before
you take it:

```sh
git log --oneline main..origin/main     # commits you don't have yet
git diff main...origin/main             # what they change
git merge --ff-only origin/main         # move your main up to it
```

`git pull` does the fetch and then the merge or the rebase in one step. When you
want to look first, run the two yourself.

```exercise
first-remote
```

## A pull request

A pull request is not a git command. It is a page on GitHub that says "please
merge this branch into that one", with room to discuss it. Git's part is one
push:

```sh
git switch -c fix-units
# ... edit and commit ...
git push -u origin fix-units
gh pr create --fill             # title and text from your commits
```

To answer a review, commit to the same branch and push again. The pull request
follows the branch, so you never open a second one.

After it is merged, bring `main` up to date and delete the branch:

```sh
git switch main
git pull
git branch -d fix-units
```

That last command sometimes says
`error: the branch 'fix-units' is not fully merged`, although GitHub says it
was. GitHub's "Squash and merge" puts one new commit on `main`, and your commits
are not in its history. Git is right, and so is GitHub. Check that the change is
in `main`, then use `git branch -D fix-units`.

## A project that isn't yours

You find a bug in a library your group uses. You can clone it, but you cannot
push to it. A fork is your own copy of the repository on GitHub's side, where
you can. Forking belongs to GitHub and similar sites; there is no `git fork`.

Your clone then has two remotes: `origin`, your fork, and `upstream`, the
original.

```sh
gh repo fork OWNER/PROJECT --clone      # fork, clone, name both remotes
cd PROJECT
git remote -v
```

By hand it is `git clone` with your fork's address, and then
`git remote add upstream` with the original's.

The original keeps moving, and your fork does not follow it. Before you start
something new, bring your `main` up to the original's, and branch from there:

```sh
git fetch upstream
git switch main
git merge --ff-only upstream/main
git push origin main
git switch -c fix-units
```

Commit on the branch, push it to `origin`, and open the pull request from your
fork to the original. Before you write a large change, look through the
project's issues, or open one. The maintainers may already have a fix, or may
want it done another way.

```exercise
sync-a-fork
```

## Where it goes wrong

- **You commit to your fork's `main`.** Then `git merge --ff-only upstream/main`
  refuses as soon as the original moves, because the two have diverged. Keep
  `main` as a copy of the original and do all work on branches.
- **You create the GitHub repository with a readme.** It then has a first commit
  that your laptop's repository does not share, and the push is refused. Create
  it empty, or let `gh repo create` do it.
- **You trust an old `origin/main`.** Run `git fetch` before you compare, branch
  or say "nobody has touched this".
