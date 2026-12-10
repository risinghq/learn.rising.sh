# Hints: large data in the history

- Measure first: `git count-objects -vH` and
  `git rev-list --objects --all | git cat-file --batch-check='%(objecttype) %(objectsize) %(rest)' | sort -k2 -n | tail`.
- There are three ways to rewrite the history:
  - `git rebase -i` and edit the commit that added the files.
  - `git filter-repo --invert-paths --path data/raw.bin --path a.out`. Install
    it with `pip install git-filter-repo`. The git project recommends it.
  - `git filter-branch --index-filter 'git rm --cached --ignore-unmatch ...'`.
    It ships with git but is slow and leaves copies in `refs/original/`.
- Rewriting changes the hash of every commit from the first one it touches. Why?
  Look at the fields a commit object has.
- In a shared repository, everyone would have to clone again. That is why it is
  better that the data never gets in: `.gitignore`, Git LFS, DVC or Zenodo.
