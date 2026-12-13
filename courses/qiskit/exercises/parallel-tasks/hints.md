# Hints

1. A decorated call returns a pending task, not its value.
2. Create the pass manager inside `depths`, then gather all the references.
3. Call the decorated function once per circuit and pass the whole list to
   `get`.
