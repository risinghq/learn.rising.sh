# Hints

1. A replica applies a write some time after the primary answers it. Compare
   that time with how soon a user reloads.
2. Add the writes to the reads that would land on the primary, and compare with
   what one server answers.
3. Only the user who saved needs to see the save at once. Count how many reads a
   second come from users who saved in the last minute.
4. An asynchronous replica has applied everything up to its lag, and nothing
   after it.
