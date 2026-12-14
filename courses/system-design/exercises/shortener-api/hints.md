# Hints

1. Two endpoints are enough: one creates a link, one opens it. Opening a link is
   a redirect, so decide between `301` and `302` and say what each costs.
2. Every redirect is a lookup of one code. Write down which store makes a
   one-key lookup cheap at 4,000 a second.
3. Count the codes: 6 billion links need a space well above 6 × 10⁹. Compare 62⁶
   and 62⁷, then decide what happens when a new code is already taken.
