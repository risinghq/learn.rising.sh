# Shard the link store

The shortener keeps 6 billion links at 500 bytes each: 3 TB. It keeps three
copies of every record, and the database takes about 1,200 reads a second at
peak behind the cache and 120 writes a second. A node has a 2 TB disk that you
fill to 60%, and handles 5,000 reads a second. Write in `design.md`:

- the shard key, and why it spreads the data and the requests evenly;
- how a record maps to a shard;
- how many nodes you need, worked out from storage and from traffic;
- what happens when you add a node, and what happens to one very popular link.

Then check your design against the points under `## Check` and tick each one.
