# Fix a loose struct

`Particle` in `fix_loose_struct.jl` has two fields with no type, so every `p.v`
that `energy` reads comes out of a box. Give `Particle` a type parameter so its
fields have a concrete type. `energy` must then allocate nothing, and return a
`Float64` for `Float64` particles and a `Float32` for `Float32` ones. Do not
change `energy`.
