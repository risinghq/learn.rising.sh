# Three observables by ten values

This code wants a `sweep_evs` with one row per observable (`ZZZ`, `XXX`, `YYY`)
and one column for each of the 10 values of `a`, but it comes out with shape
`(10,)`. Fix how `observables` is built.
