# Hints

1. `circuit.data` holds the instructions. `item.operation.name` is `"measure"`
   or `"if_else"`, and `item.clbits` holds the bits a measurement writes.
2. `item.operation.condition[0]` is the target. Keep a set of the targets
   already sent.
3. When a measurement arrives, remove from the set the targets it touches. A
   register contains a bit if `bit in register`; a single bit only equals
   itself.
