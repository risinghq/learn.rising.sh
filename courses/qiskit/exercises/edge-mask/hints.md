# Hints

1. First compute which bits passed, as in the node mask.
2. An edge is satisfied by `passed[:, a] | passed[:, b]`.
3. Start with everything true and apply `&=` once per edge.
