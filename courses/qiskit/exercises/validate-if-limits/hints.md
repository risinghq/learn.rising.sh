# Hints

1. Walk `qc.data` and look at `inst.operation.name`.
2. The branches are in `op.blocks`. While you walk them you can tell that you
   are already inside an `if`.
3. The condition of an `if` is in `op.condition`. Reject a register whose `size`
   is greater than 32.
