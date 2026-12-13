# Hints

1. There are two lists of basis gates. The second adds `rx` and `rzz`.
2. Use `generate_preset_pass_manager(3, backend=..., scheduling_method="alap")`.
3. Count with `isa.count_ops().get(name, 0)` and return the four numbers in
   order.
