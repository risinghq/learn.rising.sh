# Hints

1. Consolidating leaves a `unitary` gate, which is not a basis gate yet.
2. There is a synthesis pass that turns a unitary into gates of a given set.
3. The pass is called `UnitarySynthesis` and goes at the end of the list, after
   consolidating.
