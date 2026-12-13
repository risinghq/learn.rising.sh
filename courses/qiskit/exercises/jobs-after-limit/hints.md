# Hints

1. Walk the jobs and build a new dictionary for each one.
2. First separate the jobs that are running, since nothing happens to them. For
   the rest, decide with `is_limit`.
3. Each result has three keys, `id`, `state` and `priority`, and the list keeps
   the input order.
