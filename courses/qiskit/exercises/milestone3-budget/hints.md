# Hints

1. The hardware runs the transpiled circuit, and each `rzz` becomes several
   gates.
2. Change only the line that measures `depth`. The manager `pm` is already
   created.
3. The shape is `pm.run(chain(___)).depth()`.
