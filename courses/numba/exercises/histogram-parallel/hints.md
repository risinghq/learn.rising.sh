# Hints

1. A `prange` loop that adds to one shared `result` loses counts: two threads
   read the same bin, both add 1, and one write overwrites the other.
2. Split the values into `get_num_threads()` chunks and loop over the chunks
   with `prange`. Each chunk counts into its own `np.zeros(bins, np.int64)`.
3. Store each chunk's counts in a row of a `(chunks, bins)` array, and return
   the sum over its rows with `.sum(axis=0)`.
