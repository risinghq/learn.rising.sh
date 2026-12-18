# Rates from fidelities

A learning experiment measures the fidelity of several Paulis. A Pauli-Lindblad
model needs the rate of each error term. One fidelity mixes several rates:

$$
-ln(f_P) / 2 = sum_(j "that anticommutes with" P) r_j
$$

Write `rates(fidelities, terms)`:

- `fidelities` maps each measured Pauli to its fidelity, for example
  `{"ZZ": 0.9, "ZI": 0.92, "IZ": 0.95}`.
- `terms` is the list of error terms in the model, for example
  `["XI", "IX", "XX"]`.

Return a dictionary from each term to its rate, as a `float`. The tests always
give you enough Paulis to separate the terms.
