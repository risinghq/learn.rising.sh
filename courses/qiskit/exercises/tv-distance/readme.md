# Total variation distance

Complete `tv_distance(a, b)`. It takes two count dictionaries
`{bitstring: shots}` and returns their total variation distance, $"TV" ( a , b
) = inline(12/(sum))_x | p_a ( x ) - p_b ( x ) |$, where $p ( x )$ is the
fraction of shots with bitstring $x$. The sum runs over every bitstring that
appears in either count, and the counts can have different numbers of shots. It
is 0 when they are equal and 1 when they share no bitstring. For example,
`{'00': 3, '11': 1}` against `{'00': 1, '11': 1}` gives `0.25`.
