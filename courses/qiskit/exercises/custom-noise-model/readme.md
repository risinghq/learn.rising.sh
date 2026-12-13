# A custom noise model

NEAT accepts an Aer model. The one below puts a depolarizing error `p_cx` on
every CNOT of the backend. Change `p_cx` so that your model gives a larger mean
difference at 3 layers than the backend's model: a more pessimistic diagnosis.
