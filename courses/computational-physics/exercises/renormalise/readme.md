# Pull a copy back

In `renormalise.py`, write `renormalise(a, b, d0)`. The file already imports
`math`.

`a` and `b` are two states of the same system, as lists of numbers. They have
drifted apart. Move `b` along the line from `a` to `b` until it sits at distance
`d0` from `a`. Return the new `b` as a list, and the natural log of how much the
gap had grown: `log(d / d0)`, where `d` is the distance before the move.

The gap may also have shrunk. Then the log is negative and `b` moves out.
