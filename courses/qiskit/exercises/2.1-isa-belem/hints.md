# Pistas

1. Un circuito ISA usa solo las puertas del chip y su conectividad.
2. El pass manager preestablecido recibe el backend y lo conoce por completo.
3. Crea el pass manager con
   `generate_preset_pass_manager(optimization_level=1, backend=...)` y llama a
   su método `run`.
