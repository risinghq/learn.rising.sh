# Hints

1. You need the transpiled depth of each number of steps before you can compare
   it with the budget.
2. Create the pass manager once, outside the loop, with
   `generate_preset_pass_manager` and the backend.
3. Store the depths in a dictionary `steps → depth`. The result is the largest
   `steps` whose depth fits, with a default value of 0.
