# Hints

1. `ANY` is not a backend. It signals that every backend of the plan is allowed.
2. There are two cases: the list is exactly `["ANY"]`, or it is something else.
3. Compare the whole list with `["ANY"]` instead of testing membership, so an
   empty list stays empty.
