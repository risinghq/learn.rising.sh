# Undo the readout error

A qubit reads a 0 as 1 with probability `flip0` and a 1 as 0 with probability
`flip1`. If the state has probability `p` of being 1, the fraction of shots that
read 1 is `p * (1 - flip1) + (1 - p) * flip0`.

Complete `corrected(counts, flip0, flip1)`. `counts` is a dictionary like
`{"0": 7232, "1": 2768}`, where a key may be missing. It returns the estimate of
`p`, kept between 0 and 1.
