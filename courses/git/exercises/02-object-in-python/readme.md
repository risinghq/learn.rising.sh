# A git object written in Python

Finish `blob.py` so that it stores a file as a git object without calling git.
The checker runs your script with a `PATH` that holds only Python.

```sh
python blob.py data.csv
```

must print the same hash as `git hash-object data.csv` and leave the object in
`.git/objects`, where `git cat-file -p HASH` can read it.

Start with:

```sh
rising pull git/02
cd 02-object-in-python
```

## What you need to know

Git stores a blob like this:

1. Build `b"blob " + size_in_bytes + b"\0" + content`.
2. The hash is the SHA-1 of those bytes, in hexadecimal.
3. The file is the same bytes compressed with zlib.
4. The path is `.git/objects/`, then the first 2 characters of the hash, `/`,
   and the remaining 38.

Run `rising test` to check your work. If you are stuck, `rising hint` prints
hints.
