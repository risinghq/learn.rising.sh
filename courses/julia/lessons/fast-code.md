# Fast code

Julia compiles each function once for each combination of argument types. The
compiled code can run about as fast as C when the compiler can tell the type of
every variable from the types of the arguments. This lesson shows how to check
that, and how to stop a hot loop from allocating memory.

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

A union this small costs almost nothing. The compiler splits it into one branch
per type: on ten million floats `total_bad` took 11.57 ms and the fixed version
below 11.60 ms. The fix still matters, because every caller of `total_bad` gets
the union back and has to handle both types. Start from `zero(eltype(xs))`, the
zero of whatever the elements are, and the type is fixed:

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

## Loose types

Guess first. The same 1000 floats now sit in a `Vector{Any}`. How many bytes
does `total_bad` allocate to add them?

1. None.
2. 16 bytes.
3. 16,000 bytes.

<details data-answer="3">
<summary>Result</summary>

16,000 bytes. The compiler does not know the type of the running sum, so each of
the 1000 additions puts its result in a new box of 16 bytes.

</details>

A union of two types is cheap. When the compiler can only say `Any`, it keeps
each value in a box: 16 bytes on the heap, holding a type tag and the number.
Every `+` reads both tags and looks up the method while the program runs, and
every result needs a new box. The same 1000 numbers in a `Vector{Any}`:

```julia
loose = Vector{Any}(xs)
total_bad(loose)
println(@allocated total_bad(loose))
```

```text
16000
```

That is one 16-byte box per element. Step through the loop for each element
type:

```figure
boxed-sum
```

A struct field with no type does the same thing to every value read from it:

```julia
struct Loose
    v
end
struct Tight
    v::Float64
end
function addup(ps)
    s = 0.0
    for p in ps
        s += p.v
    end
    s
end
loose_ps = [Loose(x) for x in xs]
tight_ps = [Tight(x) for x in xs]
addup(loose_ps)
addup(tight_ps)
println(@allocated(addup(tight_ps)), " ", @allocated(addup(loose_ps)))
```

```text
0 16000
```

`Tight` holds only `Float64`. A type parameter, written in braces after the
name, keeps the field concrete for any number type. Julia reads `T` from the
argument when you build the value, so each type gets its own compiled `addup`:

```julia
struct Item{T}
    v::T
end
items = [Item(x) for x in xs]
addup(items)
println(typeof(Item(1.5)), " ", typeof(Item(1.5f0)))
println(@allocated addup(items))
```

```text
Item{Float64} Item{Float32}
0
```

Summing ten million random floats on our test machine:

| The numbers come from                                 | Time    | Allocated |
| ----------------------------------------------------- | ------- | --------- |
| a `Vector{Float64}`                                   | 11.6 ms | 0         |
| structs with `v::Float64`                             | 11.7 ms | 0         |
| a `Vector{Real}`                                      | 207 ms  | 160 MB    |
| a `Vector{Any}`                                       | 228 ms  | 160 MB    |
| structs with an untyped `v`                           | 267 ms  | 160 MB    |
| a `Vector{Float64}`, summed into a non-`const` global | 269 ms  | 320 MB    |
| a `Vector{Float64}`, with `@simd`                     | 3.73 ms | 0         |

`Real` is abstract, so a `Vector{Real}` boxes its elements just as `Vector{Any}`
does. A global variable can change type at any time, so a loop that adds into
one boxes twice per step: the value it reads and the value it writes. Pass the
value in as an argument, or give the global a fixed type, `s::Float64 = 0.0`.

The last row is faster than the first. `@simd` lets the compiler add four
numbers with one instruction, keeping four running sums and adding them at the
end. Floating-point addition is not associative, so the order changes the last
digits: the two sums near 5 million differ by 5.76e-7. `sum(xs)` does the same
reordering for you, in 3.75 ms.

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
allocation. The second hands you a sum of squares whose type the compiler cannot
name: find it with `@inferred` and fix it. The third gives a struct with untyped
fields a type parameter, so it stays fast for `Float64` and `Float32` alike.

```exercise
running-mean
fix-sumsq
fix-loose-struct
```
