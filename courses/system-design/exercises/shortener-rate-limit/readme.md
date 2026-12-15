# Limit link creation

The URL shortener creates about 40 links a second and takes 120 at peak. Some
clients send far more: a script that creates a million links fills the code
space and hides spam. Users sign in with an API key; anonymous clients use the
website form. Write in `design.md`:

- who the limit counts and the allowance each gets, with the reason for the
  number;
- how it counts, and where the counters live across 10 servers;
- how much memory the counters take for 1 million active clients;
- what a refused client sees, and what happens when the counter store is down.

Then check your design against the points under `## Check` and tick each one.
