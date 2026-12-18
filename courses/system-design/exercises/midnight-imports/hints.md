# Hints

1. A fixed window counts each key alone. Add up what all 400 keys may send in
   the same second.
2. A bucket of size B that refills at r a second lets through at most B + r in
   any one second. Apply that to the global bucket.
3. When every client waits exactly 1 s, the refused requests all return in the
   same second. Give each one a different wait.
4. However the requests are spread, the database finishes no faster than the
   global rate. Divide the work by that rate.
