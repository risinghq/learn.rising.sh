# Cache the shortener's redirects

The URL shortener opens about 4,000 links a second, 12,000 at peak, from 6
billion links. Assume the links created in the last 30 days take 90% of the
opens. Write in `design.md`:

- what the cache holds, and where it sits;
- how big it is, worked out from the hot set;
- what the database sees at your hit rate;
- how a deleted link stops redirecting, and what happens when the cache restarts
  empty.

Then check your design against the points under `## Check` and tick each one.
