# Hints

1. Every query names a code, and codes are random. Ask what a better key would
   have to do that the code does not.
2. A key that puts new links on one shard sends all the writes there.
3. Divide the data with its copies by what one node holds. Do the same for the
   reads and take the larger node count.
4. With `hash mod N`, changing N moves almost every record. Consistent hashing
   moves about 1/N.
5. One popular link is one key on one shard, and a cache answers it.
