# Plan for a disaster

Write `disaster_plan(down_region, plan, needs_region_qubits, data_residency)`.

Return `"wait"` if you need the qubits of that region, if your data must stay in
it, or if the plan is `Open`. Otherwise return `"instance in <region>"` with the
other region: `eu-de` if `us-east` is down, and `us-east` in any other case.
