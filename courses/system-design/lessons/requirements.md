# Requirements and estimates

A design starts from what the system must do and how much of it. This lesson
turns a brief into requirements and into the few numbers that decide the rest:
requests per second, storage and the ratio of reads to writes.

You need to know what a web server, a database and an HTTP request are.

## What it does, and how well

A requirement is one of two kinds. A functional requirement says what the system
does: "a user posts a comment", "a reader sees the comments under an article". A
non-functional requirement says how well it does it:

| Quality      | Question it answers                                   |
| ------------ | ----------------------------------------------------- |
| Latency      | How long may one request take?                        |
| Availability | What share of the time must it answer?                |
| Durability   | May it ever lose data it accepted?                    |
| Scale        | How many users, requests and bytes must it handle?    |
| Consistency  | Must every reader see a write at once, or can it lag? |

Write each one so that it could fail: "a comment appears within 2 seconds for
every reader" can be tested; "comments are fast" cannot. Write down what is out
of scope too, such as editing or moderation, so the design does not grow to fit
features nobody asked for.

## Estimate the load

A day has 86,400 seconds, about 10⁵. Divide the actions per day by it to get the
average rate per second, then multiply by 2 or 3 for the peak hour. A comment
service that stores 10 million comments a day:

```text
writes  10,000,000 / 86,400        ≈ 116 per second, about 350 at peak
reads   20 reads per comment       ≈ 2,300 per second, about 7,000 at peak
```

Round hard. The answer only has to decide between designs: 100 writes a second
fits one database, and 100,000 does not.

## Estimate the storage

Storage is the records per day, times the size of one record, times how long you
keep them. With 500 bytes a comment, kept five years:

```text
per day     10,000,000 × 500 B   = 5 GB
five years  5 GB × 365 × 5       ≈ 9 TB
```

Nine terabytes fits a few machines. Count indexes and replicas on top: three
copies of the data triple it.

## Numbers worth knowing

| Operation                         | Time      |
| --------------------------------- | --------- |
| Read 1 MB from memory             | 100 µs    |
| Random read from an SSD           | 100 µs    |
| Round trip inside one data centre | 0.5 ms    |
| Read 1 MB from an SSD             | 1 ms      |
| Round trip from Europe to the US  | 80–150 ms |

They are orders of magnitude, not benchmarks. They tell you when a request can
afford a database query, and when it can afford only memory.

## Availability multiplies

Availability is usually written in nines. Each nine cuts the allowed downtime
tenfold:

| Availability | Down per year | Down per 30 days |
| ------------ | ------------- | ---------------- |
| 99%          | 3.7 days      | 7.2 hours        |
| 99.9%        | 8.8 hours     | 43 minutes       |
| 99.99%       | 53 minutes    | 4.3 minutes      |
| 99.999%      | 5.3 minutes   | 26 seconds       |

A request that must pass through several parts works only when all of them work,
so their availabilities multiply. Five parts at 99.9% each give 0.999⁵ ≈ 99.5%,
five times the downtime of any one of them. Two copies of a part, either of
which can answer, fail together with chance (1 − a)² if their failures are
independent: two servers at 99.9% give 99.9999%. A chain loses nines and
redundancy wins them back. Real failures are often shared, such as a bad deploy
that reaches both servers, so treat the second figure as a ceiling.

A part is in the chain only if its failure fails the request. A cache that the
server skips when it does not answer, reading the database instead, is not in
the chain, as long as the database can take the extra reads.

## The tail grows with fan-out

An average hides the slow requests, so latency is stated as a percentile: a p99
of 50 ms means 99 requests in 100 finish within 50 ms. The slowest 1% is the
tail.

Guess first. A page calls 100 servers in parallel and waits for all of them.
Each call is slow 1 time in 100. How many pages are slow?

1. About 1 in 100.
2. About 1 in 10.
3. More than half.

<details data-answer="3">
<summary>Result</summary>

The third. All 100 calls are fast only 0.99¹⁰⁰ ≈ 37% of the time, so 63% of the
pages wait for at least one slow call.

</details>

When one request calls many servers in parallel and waits for all of them, it is
as slow as its slowest call. If each call is slow with chance p, the request is
slow with chance 1 − (1 − p)ⁿ. Move the slider to 100 calls:

```figure
tail-fanout
```

At 100 calls that are each slow 1 time in 100, 63% of requests are slow: the p99
of one server has become the median of the page. To keep the page slow only 1%
of the time, each of 100 calls would have to be slow 1 time in 10,000. A design
that fans out sets its latency target on the p99.9 or p99.99 of each part, or
cuts the fan-out.

## Where estimates go wrong

- **An average for a peak.** Traffic has a daily cycle and spikes: a link shared
  by a celebrity gets a month of opens in an hour. Size for the peak, and name
  the spike you plan to survive.
- **A unit slip.** Bits for bytes, a month's total for a year's, a million for a
  billion. Write the unit on every line of the arithmetic, so a slip shows.
- **Data without its copies.** Three replicas, indexes and backups can make 3 TB
  of records into 15 TB of disks.
- **A latency target with no percentile.** "Under 100 ms" on average lets 5% of
  users wait a second. State the percentile and where it is measured.
- **A chain counted as one part.** An availability target belongs to the whole
  path. Multiply the parts before you promise it.

## Write it down

A design exercise is a Markdown file, `design.md`. Each `##` section opens with
a `>` prompt; write your answer under it. The `## Check` section is a rubric:
check your design against each point, then tick it, `- [x]`. `rising test`
passes when every section has an answer and every point is ticked, and then it
puts a worked answer, `reference.md`, next to yours. Compare the two: the rubric
says what a good design covers, and the reference shows one way to cover it.

```exercise
shortener-requirements
```

The second exercise multiplies the parts of the shortener's redirect and finds
the tail of a page that reads 30 shards.

```exercise
redirect-budget
```
