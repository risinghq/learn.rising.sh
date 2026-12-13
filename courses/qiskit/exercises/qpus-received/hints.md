# Hints

1. The `--qpu=` option holds names separated by commas, with no spaces.
2. Find the option with a regular expression and split the text with
   `split(",")`.
3. Keep only the names that appear in some resource of `config`, walking the
   requested list.
