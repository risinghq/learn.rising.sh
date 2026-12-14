# URL shortener: requirements and estimates

One way to answer. Yours can differ and still be right: compare the reasoning,
not the wording.

## Functional requirements

- A user submits a long URL and gets a short link back.
- Anyone who opens a short link is redirected to its long URL.
- A link stops working after five years.

Out of scope: accounts, custom codes, editing a link, click analytics.

## Non-functional requirements

- Opening a short link redirects within 50 ms at the 99th percentile, measured
  at our servers. A redirect is on the path of every click, so it must be fast.
- Redirects answer 99.99% of the time, about 4 minutes of downtime a month. A
  dead short link breaks pages we do not control.
- A link that was created is never lost. Losing one breaks every place it was
  shared.
- A new link works for every reader within 1 second of its creation.

## Estimates

```text
seconds per month   30 × 86,400                = 2,592,000 ≈ 2.6 × 10⁶
writes              100,000,000 / 2,592,000    ≈ 39 per second, about 120 at peak
reads               39 × 100                   ≈ 3,900 per second, about 12,000 at peak
read to write       100 : 1
links in 5 years    100,000,000 × 12 × 5       = 6 × 10⁹
storage             6 × 10⁹ × 500 B            = 3 TB, 9 TB with three replicas
```

The service reads a hundred times more than it writes, so the design should make
reads cheap: that is where a cache pays. Writes at 120 a second fit one
database. Three terabytes fit one large machine, but not in memory.
