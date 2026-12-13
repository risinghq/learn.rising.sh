# Hints

1. An ideal Bell circuit produces only `00` and `11`. Everything else is noise.
2. The counts are a dictionary `{string: shots}`. A string that did not appear
   is not in it.
3. Add two `get` calls on `bell_counts`, one for each wrong string, with 0 if it
   is missing.
