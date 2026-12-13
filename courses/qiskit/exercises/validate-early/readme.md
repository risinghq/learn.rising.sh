# Validate before the costly stage

Fix `my_function(inputs)`: validate `t_steps` before calling the costly stage
`build`. An invalid input must raise `ValueError` without increasing
`COST["stages"]`.
