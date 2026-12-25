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
| Random              | Random characters, retried on a collision   | No order to follow, and collisions are rare while the space is mostly empty.       |

A counter's bottleneck shrinks when each server takes a block of a thousand
numbers at once and hands them out locally. A collision check is a conditional
write: insert only if the key is absent, and retry on failure.

Base 62 uses `0-9`, `a-z` and `A-Z`. Each character multiplies the space by 62:

```text
5 characters   62⁵ ≈ 9.2 × 10⁸
6 characters   62⁶ ≈ 5.7 × 10¹⁰
7 characters   62⁷ ≈ 3.5 × 10¹²
```

## How full the space gets

Guess first. A link shortener has stored 6 billion links under random codes of
seven characters, and it adds 40 a second. How often does a new code hit one
that is taken?

1. About once every 15 seconds.
2. About once a day.
3. About once a year.

<details data-answer="1">
<summary>Result</summary>

The first. The links fill 6 × 10⁹ / 3.5 × 10¹² = 0.17% of the space, so 1 insert
in 590 collides. At 40 inserts a second, that is one every 15 seconds.

</details>

A random code collides when it lands on a code already taken. The chance is the
share of the space in use: with n codes stored out of M, the next insert hits a
taken one n/M of the time. Over all n inserts that adds up to about n²/2M
collisions, so they grow with the square of the links stored.

```figure
code-collisions
```

The shortener stores 6 billion links. In six characters the space ends up 11%
full: one new code in ten is taken by the fifth year, and the inserts along the
way collide about 3.4 × 10⁸ times. That is a little over n²/2M, 3.2 × 10⁸,
because a retry can collide too. In seven characters the space is 0.17% full,
one insert in 590 collides, and the five years cost about 5 million retries.
Each retry is one more conditional write, so that is cheap. The write has to be
conditional all the same: at 40 inserts a second, seven characters still collide
about once every 15 seconds by the fifth year.

## Where keys go wrong

- **A plain write instead of a conditional one.** A put that overwrites lets the
  second link with a code replace the first, and nobody sees an error. The first
  link now sends its readers somewhere else.
- **A truncated hash.** Six characters of a hash collide like random codes, but
  retrying gives the same code again, since the input has not changed. The fix
  appends a counter or a salt to the input and hashes again.
- **Guessable codes.** A counter hands out `x7Gq2`, then `x7Gq3`. Anyone can
  walk the space and read every link. Random codes, or a counter passed through
  a keyed permutation, hide the order.
- **A short code used as a secret.** With 0.17% of seven characters in use, one
  random guess in 590 opens somebody's link. Limit how fast one client may miss,
  and put a private link behind a login or a code of 22 characters.
- **Characters that look alike.** `0` and `O`, `1`, `l` and `I` are misread when
  a code is printed or read aloud. Dropping those five leaves 57 characters;
  seven of them still give 57⁷ ≈ 1.95 × 10¹², 0.3% full after five years.
- **Sequential keys in a range-partitioned store.** A store that splits keys
  into ranges sends every new counter value to the last range, so one machine
  takes all the writes. A hash-partitioned store, or random codes, spreads them.

```exercise
shortener-api
```

The next exercise is a design someone else wrote. Find what breaks, with the
numbers, then fix it.

```exercise
code-review
```
