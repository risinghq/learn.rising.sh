# Types and multiple dispatch

In Python a method belongs to a class. In Julia a function owns its methods, and
a call picks the method from the types of all its arguments. This lesson shows
that rule, then uses it to add a new kind of number that computes exact
derivatives.

## A struct and its methods

A `struct` names a type and its fields. A method says which types it accepts
after `::`. `area` below is one function with two methods:

```julia
struct Circle
    r::Float64
end
struct Rect
    w::Float64
    h::Float64
end
area(c::Circle) = π * c.r^2
area(s::Rect) = s.w * s.h
println(area(Circle(1)), " ", area(Rect(2, 3)))
println(sum(area, [Circle(1), Rect(2, 3)]))
```

```text
3.141592653589793 6.0
9.141592653589793
```

`sum(area, shapes)` calls `area` on each shape, and each call picks its own
method. Neither struct knows that `area` exists: you can add a function to types
you did not write.

## All the arguments decide

The choice looks at every argument, not only the first. The most specific method
that matches wins, and a method with no types matches anything:

```julia
meet(a::Circle, b::Circle) = "two circles"
meet(a::Circle, b::Rect) = "a circle and a rectangle"
meet(a, b) = "anything else"
println(meet(Circle(1), Rect(1, 1)))
println(meet(Rect(1, 1), Circle(1)))
```

```text
a circle and a rectangle
anything else
```

This is multiple dispatch. Collisions, unit conversions and number types are all
operations on two values, and none of them belongs to only one of the two.

## When no method is most specific

Guess first. `collide(a::Circle, b)` and `collide(a, b::Circle)` both exist, and
you pass two circles. What does Julia do?

1. It runs the method you wrote first.
2. It runs the method you wrote last.
3. It throws an error.

<details data-answer="3">
<summary>Result</summary>

It throws a `MethodError`. Each method is narrower in one argument, so neither
one is the most specific. The order you wrote them in does not count.

</details>

"Most specific" is a partial order. A method is more specific than another when
each of its argument types is at least as narrow, and narrower in one. Two
methods can each be narrower in a different argument:

```julia
collide(a::Circle, b) = "circle first"
collide(a, b::Circle) = "circle second"
collide(a, b) = "neither is a circle"
println(collide(Circle(1), Rect(1, 1)))
println(collide(Rect(1, 1), Circle(1)))
try
    collide(Circle(1), Circle(2))
catch e
    println(first(split(sprint(showerror, e), '\n')))
end
```

```text
circle first
circle second
MethodError: collide(::Circle, ::Circle) is ambiguous.
```

Two circles match both of the first two methods. The first is narrower in `a`,
the second in `b`, so neither beats the other. Julia does not pick one by the
order you wrote them in, or by the first argument as Python would. It throws,
and names the call. Pick the types below and watch which methods match:

```figure
ambiguity
```

The fix is a method for exactly the tied case. It is narrower than both, so it
wins:

```julia
collide(a::Circle, b::Circle) = "two circles"
println(collide(Circle(1), Circle(2)))
```

```text
two circles
```

The error only appears when the tied call runs, so a test that never passes two
circles never sees it. `Test.detect_ambiguities(MyModule)` lists every tied pair
in a module without calling anything, and package test suites run it for that
reason.

## Adding to Base

`+` is an ordinary function in `Base`. Add a method to it and your type joins
everything already written with `+`, such as `sum`:

```julia
struct Money
    cents::Int
end
Base.:+(a::Money, b::Money) = Money(a.cents + b.cents)
Base.show(io::IO, m::Money) = print(io, "\$", m.cents ÷ 100, ".", lpad(m.cents % 100, 2, "0"))
println(Money(150) + Money(275))
println(sum([Money(100), Money(250), Money(5)]))
```

```text
$4.25
$3.55
```

`Base.show` decides how a value prints. `sum` was written long before `Money`,
and it works because it only calls `+`.

## Promotion

`1 + 2.5` mixes an `Int` and a `Float64`. No method adds those two types
directly. Julia first converts both to a common type, then adds:

```julia
println(1 + 2.5, " ", promote(1, 2.5))
```

```text
3.5 (1.0, 2.5)
```

A new number type takes part with two definitions: `convert`, which turns a
plain number into the new type, and `promote_rule`, which names the common type.
After that, `2 * d` works for any `d` of the new type with only the `*` for two
values of that type.

## Dual numbers

A dual number is a pair $( v , s )$: a value and a slope. Take the rules of
calculus as its arithmetic:

$$
( a , a ' ) + ( b , b ' ) = ( a + b , a ' + b ' ) wide ( a , a ' ) ( b , b ' ) = ( a b , a ' b + a b ' )
$$

$$
sin ( a , a ' ) = ( sin a , a ' cos a )
$$

Start from $( x , 1 )$, the variable with slope 1, and run any function built
from these operations. The slope of the result is the exact derivative at $x$,
with no step size and no rounding beyond the usual. This is forward-mode
automatic differentiation, and ForwardDiff.jl works this way.

In Julia it is a struct and one method per rule. Every function written with
`+`, `*` and `sin`, including ones written before your type, then
differentiates.

```exercise
fix-ambiguity
dual-numbers
```
