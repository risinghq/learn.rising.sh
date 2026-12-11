# Pistas

1. Usa una sola semilla para que la comparación sea reproducible.
2. El nivel es el primer argumento de `generate_preset_pass_manager`; recórrelos
   en un bucle.
3. La forma es
   `resultado[str(___)] = generate_preset_pass_manager(___, backend=backend, seed_transpiler=1).run(qc).depth()`.
