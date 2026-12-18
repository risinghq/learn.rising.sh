# Hints

1. `fieldtypes(typeof(Particle(0.0, 1.0)))` shows `(Any, Any)` before the fix.
2. `Float64` fields would fix the speed and break the `Float32` test.
3. Write `struct Particle{T}` and give both fields the type `T`.
