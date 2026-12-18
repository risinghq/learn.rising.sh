# Short-code design review

One way to answer. Yours can differ and still be right: compare the reasoning,
not the wording.

## What breaks

```text
space            62⁶ ≈ 5.7 × 10¹⁰
full after 5 y   6 × 10⁹ / 5.7 × 10¹⁰ ≈ 11%
collisions       n²/2M ≈ (6 × 10⁹)² / (2 × 5.7 × 10¹⁰) ≈ 3.2 × 10⁸
```

- Two different URLs get the same code about 3 × 10⁸ times, about one new link
  in 19. A hash spreads its outputs like random codes, so six characters fill up
  the same way.
- Each collision is silent. The plain put replaces the older link, so the people
  who shared it are sent to a stranger's page, and nothing logs an error. Late
  in the five years this happens about four times a second.
- A retry cannot help: hashing the same URL gives the same code.
- Posters mix up `0` and `O`, `1`, `l` and `I`. A reader who types the wrong one
  lands on another link or a 404.

## Fix

- Make each code from 7 random characters out of 57: base 62 without `0`, `O`,
  `1`, `l` and `I`. The space is 57⁷ ≈ 1.95 × 10¹², 0.3% full after five years.
- Write with insert-if-absent. On a conflict, draw a new code and try again.
  About one insert in 330 retries once at the end, so the cost is small.
- Give up deduplication. Most URLs are shortened once, and two people who
  shorten the same URL may want separate counts and expiry. Keeping it would
  need a second index from URL to code, another write per link and a read before
  every insert.
- When a typed code holds one of the dropped characters, answer with a page that
  says the code has a typo, not with another link.

## Check

Every check holds in this design.
