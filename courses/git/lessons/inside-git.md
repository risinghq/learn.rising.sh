# Inside git

When git fails, the usual move is to paste the error into a search engine and
run the first command that comes up. Sometimes that works. Other times the case
was different and the command deletes work. If you know what git stores, you can
judge a fix before you run it.

Git is a database of objects whose names are hashes. Once you know the four
object types, the commands stop being magic. In this lesson you open `.git` and
read what is there, byte by byte.

## Open the .git directory

```sh
git init demo && cd demo
ls .git
```

The names that matter are `HEAD`, `objects/`, `refs/` and `index`. The rest is
configuration, hooks and logs.

## A blob

```sh
printf 'hello world\n' > hello.txt
git add hello.txt
find .git/objects -type f
```

```text
.git/objects/3b/18e512dba79e4c8300dd08aeb37f8e728b8dad
```

`git add` already wrote an object. There is no commit yet. Ask git what it is:

```sh
git cat-file -t 3b18e512   # blob
git cat-file -s 3b18e512   # 12
git cat-file -p 3b18e512   # hello world
```

Now without git. The file is compressed with zlib:

```python
import zlib, hashlib

raw = zlib.decompress(open(".git/objects/3b/18e512dba79e4c8300dd08aeb37f8e728b8dad", "rb").read())
print(raw)  # b'blob 12\x00hello world\n'
print(hashlib.sha1(raw).hexdigest())  # 3b18e512dba79e4c8300dd08aeb37f8e728b8dad
```

That is the whole format: the type, a space, the size in bytes, a null byte and
the content. The file name is the SHA-1 of those bytes. The name `hello.txt`
does not appear. A blob stores only content.

Guess before you try it. You run `cp hello.txt copy.txt` and `git add copy.txt`.
How many new files appear in `.git/objects`?

1. None.
2. One, a blob for `copy.txt`.
3. Two, a blob and a record of its name.

<details data-answer="1">
<summary>Result</summary>

The first. The content is the same, so the hash is the same, and that blob is
already there. The name `copy.txt` goes into the index, and later into a tree.

</details>

```exercise
object-in-python
```

## A tree and a commit

```sh
git commit -m "First commit"
git cat-file -p HEAD
```

```text
tree 68aba62e560c0ebc3396e8ae9335232cd93a3f60
author Ada Lovelace <ada@example.org> 1767229200 +0000
committer Ada Lovelace <ada@example.org> 1767229200 +0000

First commit
```

Your hashes from here on differ from these, because your commit holds your name
and the current time.

```sh
git cat-file -p 68aba62e
```

```text
100644 blob 3b18e512dba79e4c8300dd08aeb37f8e728b8dad	hello.txt
```

A tree maps names to blobs and to other trees. A commit points to a tree and to
its parents, and records the author, the date and the message. The fourth type,
`tag`, points to a commit and gives it a name and a signature.

```exercise
read-objects
```

## A commit is a full snapshot

Make a second commit that adds a directory:

```sh
mkdir data && printf 'goodbye\n' > data/goodbye.txt
git add data && git commit -m "Add data"
git ls-tree HEAD~1
git ls-tree HEAD
```

```text
100644 blob 3b18e512dba79e4c8300dd08aeb37f8e728b8dad	hello.txt

040000 tree 9cab3d0bcce32260c547c6006417b5fda484a210	data
100644 blob 3b18e512dba79e4c8300dd08aeb37f8e728b8dad	hello.txt
```

The second commit does not store "added `data/goodbye.txt`". It stores a tree
with every file. `hello.txt` did not change, so both trees point to the same
blob `3b18e512`. Git does not copy it, because the same content has the same
name.

`git rev-list --objects --all` lists every object reachable from a branch. There
are seven: two commits, three trees and two blobs. No diff between commits is
stored anywhere. `git diff` computes it each time by comparing two trees. That
is also why switching branches is fast: git writes out the other commit's
snapshot without rebuilding anything.

## What one commit writes

A full snapshot sounds expensive, but a commit writes only what changed. Edit a
file two directories deep and git writes five objects: the new blob, a new tree
for each directory on the path (`fit`, `src`, the root), and the commit. Every
other tree and blob is the parent's, reused by hash. A file at depth _d_ costs
_d_ + 3 objects, whatever the size of the repository: 3 at the root, 4 one
directory down, 5 two down. These counts were measured with
`git rev-list --objects` before and after each commit.

Pick files below and see which objects the next commit writes.

```figure
object-graph
```

A rename changes only a name, and names live in trees. The blob keeps its hash,
so a rename writes the trees on the path and the commit, and no blob at all.
That is also why git has no rename record: `git log --follow` and `git diff -M`
find renames afterwards by matching blob hashes, then by content similarity (50%
by default).

```exercise
snapshots-and-renames
```

## Branches and HEAD

```sh
cat .git/HEAD              # ref: refs/heads/main
cat .git/refs/heads/main   # the hash of your second commit
```

A branch is a text file holding a hash. `HEAD` says which branch you are on.
Creating a branch writes 41 bytes, which is why branches in git cost nothing.

If `HEAD` holds a hash and not `ref: ...`, you are in "detached HEAD". No branch
reaches the commits you make there.

```exercise
branch-by-hand
```

## What git commit does

`git commit` does three things, and each has its own plumbing command:

1. `git write-tree` turns the index into trees.
2. `git commit-tree TREE -p PARENT` creates the commit object.
3. `git update-ref refs/heads/main COMMIT` moves the branch.

The commit-by-hand exercise asks you to make a commit this way, without
`git add` or `git commit`.

```exercise
commit-by-hand
```

## Read the code

Everything above is in the git source. Open your clone of v2.53.0.

`object-file.c:108` builds the header you saw in Python:

```c
int format_object_header(char *str, size_t size, enum object_type type,
			 size_t objsize)
{
	const char *name = type_name(type);
	...
	return xsnprintf(str, size, "%s %"PRIuMAX, name, (uintmax_t)objsize) + 1;
}
```

The `+ 1` counts the null byte that `xsnprintf` leaves at the end. That is the
`\x00` in `b'blob 12\x00'`.

`object-file.c:961`, `write_loose_object`, compresses with zlib and writes to a
temporary file. At the end it compares the hash of what it wrote with the hash
it expected, and dies with `confused by unstable object source data` if they
differ.

`commit.c:1670`, `write_commit_tree`, writes the commit line by line:

```c
	strbuf_addf(buffer, "tree %s\n", oid_to_hex(tree));

	/*
	 * NOTE! This ordering means that the same exact tree merged with a
	 * different order of parents will be a _different_ changeset even
	 * if everything else stays the same.
	 */
	for (i = 0; i < parents_len; i++)
		strbuf_addf(buffer, "parent %s\n", oid_to_hex(&parents[i]));
```

Linus Torvalds wrote that comment. It answers a question you may not have asked
yet: does the order of a merge's parents matter?

## Consequences

- Two identical files are one blob, even in different directories or commits.
- Changing an old commit changes its hash. Its child stores the parent's hash,
  so the child's hash changes too, and so on up to the tip. That is why
  rewriting public history causes trouble for everyone else.
- If one bit of an object flips on disk, its hash no longer matches. `git fsck`
  detects it.

## Packfiles

With thousands of objects, git gathers them into a packfile and stores
differences between similar versions. That is compression on disk. When git
reads an object from a pack it rebuilds it whole, and the model is still full
snapshots.

Deltas work only when two versions share bytes. A 949 KB CSV committed 40 times,
each time with 200 of its 40,000 rows changed, grew the pack by about 4 KB per
commit after `git gc --aggressive`. The same data compressed with `gzip -9` (383
KB) grew it by 373 KB per commit: a small change scrambles the whole compressed
stream, so git stores every version in full. Commit text, not archives or
compressed binaries. "Git in a research group" covers what to do with the large
files.

```sh
git gc
find .git/objects -type f
git verify-pack -v .git/objects/pack/*.idx
```

When you clone, the objects arrive packed. To see them loose again:

```sh
mkdir ../loose && cd ../loose && git init
git unpack-objects < ../demo/.git/objects/pack/pack-*.pack
find .git/objects -type f
```
