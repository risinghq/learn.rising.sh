# The bill of a session

Write `session_bill(jobs, closed, ttl=60)`. It returns the seconds that a
session charges.

- `jobs` is a list of pairs `(start, end)`, in seconds, in any order. Jobs do
  not overlap.
- `closed` is the moment you call `close()`, after the last job ends.
- While the session waits for a job it keeps charging, for at most `ttl` seconds
  after the previous job ends. Then it is deactivated and charges nothing until
  the next job starts.
- The wait between the last job and `closed` follows the same rule.
- A session with no jobs charges 0.
