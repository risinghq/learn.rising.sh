# Hints

1. Parts in series multiply: the redirect works only when all four work. Write
   99.95% as 0.9995. A 30-day month has 43,200 minutes.
2. A part is in series only if its failure fails the request. Ask what the app
   server does when Redis does not answer.
3. Two copies of a part fail together with chance (1 − a)², so two app servers
   at 99.95% give 1 − 0.0005² ≈ 99.99998%.
4. A stats page is fast only when all 30 shards are fast: 0.99³⁰.
