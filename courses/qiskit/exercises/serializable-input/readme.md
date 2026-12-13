# Serializable input

Fix `arguments(circuits)`. It returns `circuits`, `backend_name` and
`optimization_level`. `backend_name` must be the text `fake_fez`, because the
`FakeFez` object cannot be serialized.
