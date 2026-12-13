# Hints

1. `qpy.dump` and `qpy.load` work with files; you need a file that lives in
   memory.
2. The `io` module has an in-memory bytes file; you can take the bytes out of
   it, and you can give it the bytes.
3. A QPY file can hold several circuits; decide which one you return.
