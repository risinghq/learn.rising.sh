# API, data and keys

With the numbers in hand, the next decisions are the interface the service
offers, how it stores its records, and how it names them. This lesson covers an
HTTP API, choosing a data store from the access pattern, and generating unique
IDs without a central bottleneck.

## The API

Write each endpoint as a method, a path, what it takes and what it returns,
errors included. For a paste service, which stores a text and gives it a link:

```text
POST /pastes          body: { "text": "…" }
                      201 { "id": "x7Gq2", "url": "https://paste.example/x7Gq2" }
                      413 when the text is over 1 MB
GET  /pastes/{id}     200 { "text": "…" }
                      404 when no paste has that id
```

The status codes are part of the contract. A client retries a `503` and gives up
on a `404`, so the code tells it what to do next.

An HTTP redirect has two codes worth telling apart. `301 Moved Permanently` lets
browsers and proxies cache the answer and skip your server next time.
`302 Found` sends every request back to you. The first saves load; the second
lets you change, count or remove the target later.

## The data and the store

Start from how the data is read, not from the tables you would draw. List each
query with its rate:

| Query                   | Rate               | Shape              |
| ----------------------- | ------------------ | ------------------ |
| Fetch a paste by its id | thousands a second | one key, one value |
| Store a new paste       | tens a second      | one key, one value |

When every query reads or writes one record by its key, a key-value store fits:
it spreads keys across machines by hashing them, and each lookup touches one
machine. A relational database fits when queries join records, filter on several
columns, or must update several records together. Both work at this scale; pick
the one whose strengths your queries use, and say what you gave up.

## Unique IDs

An ID has to be unique, short when users see it, and cheap to generate at the
write rate. Three common ways:

| Approach            | How                                         | Trade-off                                                                          |
| ------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------- |
| Counter             | A shared counter, encoded in base 62        | Short and never collides, but the counter is one bottleneck and IDs are guessable. |
| Hash of the content | The first characters of a hash of the input | The same input gives the same ID, but two inputs can collide.                      |
| Random              | Random characters, retried on a collision   | Unguessable, and collisions are rare while the space is mostly empty.              |

A counter's bottleneck shrinks when each server takes a block of a thousand
numbers at once and hands them out locally. A collision check is a conditional
write: insert only if the key is absent, and retry on failure.

Base 62 uses `0-9`, `a-z` and `A-Z`. Each character multiplies the space by 62:

```text
5 characters   62⁵ ≈ 9.2 × 10⁸
6 characters   62⁶ ≈ 5.7 × 10¹⁰
7 characters   62⁷ ≈ 3.5 × 10¹²
```

With random IDs, keep the space far larger than the number of records: when it
is one tenth full, one insert in ten collides and retries.

```exercise
shortener-api
```
