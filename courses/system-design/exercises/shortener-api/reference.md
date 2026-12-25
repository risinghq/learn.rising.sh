# URL shortener: API and storage

One way to answer. Yours can differ and still be right: compare the reasoning,
not the wording.

## API

```text
POST /links           body: { "url": "https://…" }
                      201 { "code": "a8Kx2Qp", "short": "https://sho.rt/a8Kx2Qp" }
                      400 when the URL is not http or https, or over 2,048 characters
                      429 when one client creates too many links a minute
GET  /{code}          302, Location: the long URL
                      404 when no link has that code, or it expired
```

The redirect is a `302`. A `301` would let browsers cache it and skip us, which
saves load, but then a link reported as phishing keeps working in every browser
that saw it once, and we could never count clicks. The cache in front of the
database, in the caching lesson, carries the load a `301` would have saved.

The rate limit on `POST` keeps one client from filling the code space or using
the service to hide spam links.

## Data model

One record per link:

| Field      | Type      | Note                                  |
| ---------- | --------- | ------------------------------------- |
| code       | string    | The key, 7 characters.                |
| url        | string    | Up to 2,048 characters.               |
| created_at | timestamp | Expiry is created_at plus five years. |

Every query reads or writes one record by its code, and none joins or filters,
so a key-value store fits, such as DynamoDB or Cassandra. It hashes codes across
machines, so 3 TB and 4,000 reads a second spread over the cluster, and its
time-to-live setting deletes expired links. A relational database would also
work at this size; we would give up its joins and transactions, which this
service does not use.

## Short codes

Seven random base-62 characters: 62⁷ ≈ 3.5 × 10¹² codes. After five years, 6 ×
10⁹ are taken, under 0.2% of the space, so a new code collides about once in 600
creations.

The service writes with a condition, "insert only if this code is absent". When
the write fails, it draws a new code and tries again; two failures in a row are
rare enough to log.

Random codes have no order, so nobody can walk from one link to the next. They
are not secrets: one random guess in 600 still opens a link, so the service
limits how many misses one client may make. Six characters would give 5.7 × 10¹⁰
codes, which would be over 10% full by the end and collide on one creation in
ten.
