# Hints

1. First compute which bits passed, as in the node mask.
2. An edge is satisfied when either of its two nodes passed. Take the column of
   each node and combine them with a logical OR.
3. Start with everything true and apply `&=` once per edge.
