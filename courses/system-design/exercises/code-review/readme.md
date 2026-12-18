# Review a short-code design

A teammate wrote this plan for the shortener's codes. It must hold 6 billion
links over five years, at about 40 new links a second.

> Each code is the first 6 characters of the long URL's MD5 hash, written in
> base 62. The same URL always gets the same code, so we never store a link
> twice. The app writes `code → URL` with a plain put into a key-value store.
> Codes are printed on posters, so people will type them in.

Find what breaks, with numbers where they apply, then write a design that fixes
it. Fill in each section of `design.md`, then check your design against the
points under `## Check` and tick each one.
