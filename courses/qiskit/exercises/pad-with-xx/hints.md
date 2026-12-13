# Hints

1. `with_dd` schedules the circuit and fills the gaps with the sequence you pass
   it.
2. An XX sequence is two `XGate()` gates in a list.
3. `with_xx = with_dd([..., ...])`, with an `XGate()` in each position of the
   list.
