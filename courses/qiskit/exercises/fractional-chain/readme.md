# The chain with fractional gates

Complete `chain(n, J, h, dt, steps)` and
`transpile_chain(n, J, h, dt, steps, fractional)`. Each step applies
`rzz(2·J·dt)` on the odd links, then on the even links, and `rx(2·h·dt)` on
every spin. `transpile_chain` uses a `GenericBackendV2` that also accepts `rx`
and `rzz` when `fractional` is true. With fractional gates the circuit has no
`cz` and lasts less.
