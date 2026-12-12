# Corrige el rol lector

`rol_lector(escritor)` deriva el rol lector del escritor: quita las acciones que
terminan en `cancel`, `delete` o `update`, y devuelve los permisos que quedan,
sin duplicados y ordenados. Pero deja pasar un permiso que no debería.
Corrígelo.
