# Hints

1. You correct a flipped bit by flipping it again: the XOR with the flip mark.
2. The marks sit in the same item as the measured bits, under a key that names
   the flips of `meas`. Print the item's keys.
3. NumPy's `^` takes the XOR of two arrays of the same shape, element by
   element.
