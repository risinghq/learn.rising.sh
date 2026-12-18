# Shots to submit before filtering

Complete `shots_to_submit(useful, readout_error, n_qubits)`. It returns how many
shots to submit so that `node` postselection keeps `useful` of them on average.

1. A qubit passes when both of its readings are right or both are wrong. Each
   reading is wrong with probability `readout_error`.
2. A shot is kept only when every qubit passes.
3. Round up to a whole shot.

For 4000 useful shots on 4 qubits with a 3% readout error, it returns 5085.
