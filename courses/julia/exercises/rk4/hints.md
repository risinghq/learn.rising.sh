# Hints

1. Name the four slopes `k1` to `k4`. Each one calls `f` once.
2. Write each sum with dots: `y .+ dt/2 .* k1`. A scalar and a vector then take
   the same line.
3. A dotted expression allocates a new array. Do not write `y .+= ...`, which
   changes the caller's vector.
