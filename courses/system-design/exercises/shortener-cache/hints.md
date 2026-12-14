# Hints

1. A redirect needs one thing: the long URL for a code. The cache key and value
   follow from that.
2. The hot set is the links of the last 30 days, about 100 million of them,
   times the bytes one cached entry takes.
3. With 90% of opens in the hot set, the database sees the other 10%. Work it
   out at the average and at the peak, then again for a cache that has just
   restarted.
