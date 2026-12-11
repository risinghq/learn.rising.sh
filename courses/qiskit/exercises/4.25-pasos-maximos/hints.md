# Pistas

1. Necesitas la profundidad transpilada de cada número de pasos antes de poder
   comparar con el presupuesto.
2. Crea el pass manager una sola vez, fuera del bucle, con
   `generate_preset_pass_manager` y el backend.
3. Guarda las profundidades en un diccionario `pasos → profundidad`; el
   resultado es el mayor `pasos` cuya profundidad cabe, con un valor por defecto
   de 0.
