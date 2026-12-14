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
| Read 1 MB from memory             | 10 µs     |
| Random read from an SSD           | 100 µs    |
| Round trip inside one data centre | 0.5 ms    |
| Read 1 MB from an SSD             | 1 ms      |
| Round trip from Europe to the US  | 80–150 ms |

They are orders of magnitude, not benchmarks. They tell you when a request can
afford a database query, and when it can afford only memory.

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
