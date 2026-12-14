# Fast code

Julia compiles each function once for each combination of argument types. The
compiled code is as fast as C when the compiler can tell the type of every
variable from the types of the arguments. This lesson shows how to check that,
and how to stop a hot loop from allocating memory.

## Type stability

This sum starts at the integer `0`. Given floats, `s` is an `Int` before the
loop and a `Float64` after it, so the compiler cannot name one type for it:

```julia
function total_bad(xs)
    s = 0
    for x in xs
        s += x
    end
    s
end
println(Base.return_types(total_bad, (Vector{Float64},)))
```

```text
Any[Union{Float64, Int64}]
```

`Union{Float64, Int64}` means the compiled code checks the type of `s` on every
step. Start from `zero(eltype(xs))`, the zero of whatever the elements are, and
the type is fixed:

```julia
function total(xs)
    s = zero(eltype(xs))
    for x in xs
        s += x
    end
    s
end
println(Base.return_types(total, (Vector{Float64},)))
```

```text
Any[Float64]
```

The same function stays exact for integers and fast for `Float32`, because
`zero` follows the input.

## Testing it

`@inferred` from the `Test` standard library runs a call and fails when the
compiler could not predict the type it returned. Put it in a test and type
stability stays checked:

```julia
using Test
println(@inferred total([1.5, 2.5]))
try
    @inferred total_bad([1.5, 2.5])
catch e
    println(sprint(showerror, e))
end
```

```text
4.0
return type Float64 does not match inferred return type Union{Float64, Int64}
```

At the REPL, `@code_warntype total_bad([1.5])` prints the same finding with each
unstable variable marked in red.

## Allocation

Creating an array asks the garbage collector for memory. Inside a loop that runs
a million times, those requests cost more than the arithmetic. `@allocated`
counts the bytes a call asks for:

```julia
xs = collect(1.0:1000.0)
total(xs)
println(@allocated total(xs))
println(@allocated cumsum(xs))
```

```text
0
8072
```

`total` keeps one number. `cumsum` builds a new array: 1000 floats of 8 bytes
each, plus a header. Call a function once before you measure it: the first call
compiles it, and compiling allocates.

## Functions that change their arguments

Instead of returning a new array, write into one the caller passes in. By
convention the name of such a function ends in `!`, and the array it changes
comes first. `v .*= 2` is short for `v .= v .* 2`, and `.=` writes into the
existing array, element by element:

```julia
double!(v) = (v .*= 2; v)
v = [1.0, 2.0, 3.0]
double!(v)
println(v)
println(@allocated double!(v))
```

```text
[2.0, 4.0, 6.0]
0
```

`out = xs * 2` inside a function would only rebind the local name `out` to a new
array. The caller's array would stay as it was.

The first exercise writes a running mean into an array you are given, with no
allocation. The second hands you a sum of squares that is slow for one reason:
find it with `@inferred` and fix it.

```exercise
running-mean
fix-sumsq
```
