# URL shortener: requirements and estimates

## Functional requirements

> What can a user do with the service? List what is out of scope as well.

- A user submits a long URL and gets a short link back.
- Anyone who opens a short link is redirected to its long URL.

## Non-functional requirements

> How fast, how available and how durable must it be? Give a number for each.

- Redirects take under 50 ms at the 99th percentile.

## Estimates

> Average writes per second, average reads per second, the read to write ratio,
> and the storage for five years. Show the arithmetic.

- Writes: 39 per second. Reads: 3,900 per second.
- Storage: 100,000,000 × 500 B = 50 GB.

## Check

- [x] I separated what the service does from how well it must do it.
- [x] Each non-functional requirement has a number that a test could fail.
- [x] My average write rate is about 40 per second.
- [x] My average read rate is about 4,000 per second.
- [ ] My storage for five years is about 3 TB, before replicas.
