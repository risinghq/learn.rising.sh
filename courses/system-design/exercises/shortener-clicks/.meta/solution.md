# URL shortener: click counts

## Recording a click

The redirect publishes { code, time } to a queue and answers 302 without
waiting.

## The queue

100 B events, 4,000 a second on average: about 35 GB a day. It keeps events for
three days.

## The workers

Workers add up 1,000 events at a time and write one total per link: about 12
database writes a second at peak.

## Failures

Each batch has an id written with the totals, so a repeat is skipped. An hour of
downtime is 14.4 million events, 1.4 GB, which ten workers drain in minutes.

## Check

- [x] The redirect publishes an event and answers without waiting for the count.
- [x] My event is a few fields of about 100 bytes, and I worked out the bytes a
      day.
- [x] My queue keeps events longer than the outage I plan for.
- [x] My workers batch events, and I worked out the database writes a second.
- [x] I said what a repeated event does to a count.
- [x] I worked out the backlog after an hour of downtime and how the workers
      catch up.
