# Shots for a budget

Write `shots_for_budget(budget, circuits, run)`. A job with `circuits` circuits
can use `budget` seconds of QPU, and each run lasts `run` seconds. Return the
largest whole number of shots per circuit that fits, counting 2 seconds of
overhead for the job. If not even the overhead fits, return 0.
