# 0. Setup

Do this before the first session. It takes about 20 minutes.

## Install git and Python

- Linux: `sudo apt install git python3`, or your distribution's package manager.
- macOS: `xcode-select --install` brings git. Get Python from Homebrew or
  python.org.
- Windows: use WSL with Ubuntu. The challenges are bash scripts, and the checker
  for challenge 02 needs symbolic links, which Git Bash does not create
  correctly.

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

## The course configuration

These options change defaults that confuse people. Each one is explained in the
module where it comes up.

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

Look at the result with `cat ~/.gitconfig`. It is plain text. Git keeps no
configuration in any other hidden place.

## Connect to GitHub over SSH

```sh
ssh-keygen -t ed25519 -C "you@example.org"
cat ~/.ssh/id_ed25519.pub
```

Paste the public key into GitHub under Settings, SSH and GPG keys. Test it with
`ssh -T git@github.com`.

## Install the challenge command

`rising` creates each challenge in a new directory and checks your solution.
Install it with [uv](https://docs.astral.sh/uv/getting-started/installation/),
which also fetches the Python it needs:

```sh
uv tool install "git+https://github.com/risinghq/learn.rising.sh#subdirectory=cli"
rising list git
```

Keep the challenges in a directory of your own, for example
`mkdir ~/challenges && cd ~/challenges`.

## Clone the git source

You will read it during the course. With `--depth 1` it is about 15 MB.

```sh
git clone --depth 1 --branch v2.53.0 https://github.com/git/git ~/git-source
```
