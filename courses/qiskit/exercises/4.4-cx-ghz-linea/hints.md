# Pistas

1. Cada nivel de optimización es un pass manager distinto, por eso cambian las
   cuentas.
2. Construye el pass manager con el nivel y el chip; la semilla fija el
   resultado del routing.
3. `generate_preset_pass_manager` recibe `backend=` y `seed_transpiler=`; en el
   circuito transpilado, `count_ops()` da las cuentas por nombre.
