# Short-code design review

## What breaks

> List each problem with the plan. Say what a user sees when it happens, and how
> often, with numbers.

62⁶ ≈ 5.7 × 10¹⁰ codes, 11% full after 6 × 10⁹ links: about 3.2 × 10⁸
collisions. The plain put overwrites the older link silently. Rehashing the same
URL gives the same code. Posters mix up 0/O and 1/l/I.

## Fix

> Write the design you would ship: how a code is made, how long it is, which
> characters it uses, and how it is written.

7 random characters from 57 (no 0, O, 1, l, I), 0.3% full. Insert-if-absent, new
random code on conflict. No deduplication: it would need a URL index and a read
before every insert.

## Check

- [x] I worked out that six characters end up about 11% full, so different URLs
      share a code hundreds of millions of times.
- [x] I said that the plain put lets a new link overwrite an older one without
      an error.
- [x] My fix writes only when the code is absent, and makes a different code
      when it is not.
- [x] My codes leave out characters that are misread on a poster.
- [x] I said whether the same URL should still get the same code, and what that
      costs.
