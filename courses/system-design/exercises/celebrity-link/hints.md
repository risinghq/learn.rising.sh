# Hints

1. A Redis cluster places each key on one node by hashing it. Six nodes do not
   share one key.
2. Between the moment the key expires and the moment the first fetch writes it
   back, every read misses. That window is one database read long: 5 ms.
3. Each app server can keep the hottest links in its own memory for a second.
   Count how many reads a second then reach Redis for that key.
4. A server that sees a miss for a key already being fetched can wait for that
   fetch instead of starting another.
