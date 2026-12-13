# Decode Sampler results

Sampler results over REST arrive as hexadecimal numbers, one per shot, such as
`'0x1'`. `decode` converts them to bit strings, but `'0x1'` comes out as `'1'`
and should be `'01'`. Fix it so it pads with zeros up to `n_bits` and the counts
match `get_counts()`.
