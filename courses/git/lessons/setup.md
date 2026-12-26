# Setup

Set up your machine once before the first exercise. It takes about 20 minutes.

## Install git and Python

- Linux: `sudo apt install git python3`, or your distribution's package manager.
- macOS: `xcode-select --install` brings git. Get Python from Homebrew or
  python.org.
- Windows: use WSL with Ubuntu. The exercises are bash scripts, and the checker
  for the object-in-python exercise needs symbolic links, which Git Bash does
  not create correctly.

Check the versions. The course uses git 2.53 and needs 2.39 or later. Older git
stops with `unknown style 'zdiff3'` once you apply the configuration below.

```sh
git --version
python3 --version
```

Ubuntu 22.04 ships git 2.34. Get a current git from the git maintainers' package
archive:

```sh
sudo add-apt-repository ppa:git-core/ppa
sudo apt update && sudo apt install git
```

## Set your identity

Every commit records a name and an email. Use the email of your GitHub account
so your commits link to it.

```sh
git config --global user.name "Your Name"
git config --global user.email "you@example.org"
```

## Choose an editor

Git opens a text editor when it needs a message from you: `git commit` without
`-m`, a merge, a revert or a rebase. On many machines that is vim, which is hard
to leave if you have never used it. Nano shows its keys at the bottom of the
screen:

```sh
git config --global core.editor nano
```

In nano, Ctrl+O then Enter saves and Ctrl+X leaves. If you land in vim anyway,
press Esc, then type one of these and press Enter:

| Type  | What it does            |
| ----- | ----------------------- |
| `:wq` | save and leave          |
| `:q!` | leave without saving    |
| `:cq` | leave and stop the task |

Lines that start with `#` are notes from git and stay out of the message. An
empty message cancels a commit. A merge or a rebase already has its text filled
in, so `:q!` lets it go ahead, and `:cq` is the one that stops it. A stopped
merge still waits for you: `git merge --abort` drops it.

## The course configuration

These options change defaults that confuse people. Each one is explained in the
lesson where it comes up.

```sh
git config --global init.defaultBranch main
git config --global pull.rebase true
git config --global rebase.autoStash true
git config --global merge.conflictStyle zdiff3
git config --global rerere.enabled true
git config --global push.autoSetupRemote true
git config --global push.useForceIfIncludes true
git config --global diff.algorithm histogram
git config --global fetch.prune true
```

Look at the result with `cat ~/.gitconfig`. It is plain text.

`--global` means every repository of yours. Each repository also has its own
`.git/config`, and a value there wins. That is how you use your work email in
one project:

```sh
cd ~/lab/spectrum
git config user.email "you@university.example"
git config --show-origin --show-scope --get-all user.email
```

```text
global	file:/home/you/.gitconfig	you@example.org
local	file:.git/config	you@university.example
```

The last line is the one git uses. When git behaves differently in one
repository, `git config --list --show-origin` shows which file each setting
comes from.

## Connect to GitHub

The GitHub CLI signs you in and makes git use that login for `https://` remotes,
so you manage no keys. Install `gh` from <https://cli.github.com>, then:

```sh
gh auth login
gh auth status
```

Choose GitHub.com, HTTPS, and "Login with a web browser". If you prefer SSH keys
later, `gh auth login` can also create and upload one.

## Install rising

`rising` creates each exercise in its own folder and checks your solution.
Install it on Linux or macOS (on Windows, inside WSL). Run the same command
again to update it:

```sh
curl -fsSL https://learn.rising.sh/install.sh | sh
```

If it says the folder is not on your `PATH`, run the command it prints. Then
list the exercises of this course:

```sh
rising list git
```

Go to the folder where you keep your work, for example your home, and create the
first exercise:

```sh
rising next git
```

It makes a `git` folder there, puts the exercise inside and prints the way in.
In the exercise, `rising show` prints the task, `rising hint` gives hints and
`rising test` checks your work. Once it passes, `rising next` creates the next
one.

## Clone the git source

You will read it during the course. With `--depth 1` it is about 15 MB.

```sh
git clone --depth 1 --branch v2.53.0 https://github.com/git/git ~/git-source
```
