# Hints

1. Each precision value is one job, however many PUBs it has.
2. A dictionary from precision to a list of names groups them and remembers the
   order of appearance.
3. `dict.setdefault` returns the list for a key and creates it the first time.
   The answer is the dictionary's values, as a list.
