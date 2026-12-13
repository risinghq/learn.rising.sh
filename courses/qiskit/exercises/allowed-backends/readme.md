# Backends allowed by the instance

Write `allowed_backends(backends)`. If the instance has the list `["ANY"]`,
allow every backend in `PLAN_BACKENDS`. In any other case, allow exactly the
backends in the list. An empty list allows none.
