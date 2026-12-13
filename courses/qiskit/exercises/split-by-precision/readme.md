# Split by precision

Write `split(pubs)`. It takes a list of `(name, precision)` pairs and returns
the groups of names, one for each precision value, in the order each value first
appears. For `[("A", 0.01), ("B", 0.05), ("C", 0.01)]` it gives
`[["A", "C"], ["B"]]`.
