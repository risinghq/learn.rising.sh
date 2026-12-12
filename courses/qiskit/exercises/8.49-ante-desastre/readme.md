# Plan ante un desastre

Escribe
`ante_desastre(region_caida, plan, necesita_qubits_de_la_region, residencia_de_datos)`:
devuelve `"esperar"` si necesitas los qubits de esa región, si tus datos deben
quedarse en ella o si el plan es `Open`. Si no, devuelve
`"instancia en <región>"` con la otra región: `eu-de` si cae `us-east` y
`us-east` en otro caso.
