# Pistas

1. El backend define las puertas y el mapa que puede ejecutar el circuito.
2. Antes del `return`, pasa `qc` al gestor de pases del backend falso.
3. La forma es
   `generate_preset_pass_manager(___, backend=___, seed_transpiler=___).run(qc)`.
