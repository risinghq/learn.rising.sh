# Hints

1. `ENDPOINTS` holds pairs of a call and the permission that opens it.
2. Walk `ENDPOINTS` and keep the calls whose permission appears in `role`.
3. Use a list comprehension with `for call, permission in ENDPOINTS` and the
   condition `permission in role`.
