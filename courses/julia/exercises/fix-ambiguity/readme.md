# Fix an ambiguous method

`fix_ambiguity.jl` defines two units of `Length`, `Meters` and `Feet`, and three
methods of `+`:

- two lengths add in meters;
- a sum with feet on the left stays in feet;
- a sum with feet on the right stays in feet.

`Feet(3) + Feet(4)` matches both of the last two methods, and neither is more
specific, so that call stops with a `MethodError`.

Add one method so that the sum of two `Feet` is a `Feet`, without changing the
three that are there. `Meters + Meters` stays in meters, any sum with feet in it
stays in feet, and `detect_ambiguities` finds no tied pair.
