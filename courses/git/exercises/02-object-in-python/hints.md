# Hints: a git object written in Python

- Check each step in reverse. Open an object that git already wrote, decompress
  it with `zlib.decompress` and look at its bytes.
- The size in the header is a decimal number written as ASCII text, so
  `str(len(data)).encode()`.
- `hashlib.sha1(...).hexdigest()` gives the hash in the form git prints.
- Create the directory `.git/objects/XX` before you write the file. It may not
  exist yet.
- In git's source, `format_object_header` in `object-file.c` builds the header,
  and `write_loose_object` in the same file compresses and writes it.
