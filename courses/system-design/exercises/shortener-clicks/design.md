# URL shortener: click counts

## Recording a click

> What the redirect does with a click, and why that keeps it within 50 ms.

## The queue

> The event rate and size, the storage a day takes, and how long the queue keeps
> events.

## The workers

> How they write the counts, and the database writes a second that makes at
> peak.

## Failures

> What a repeated event does, and what happens when the workers are down for an
> hour.

## Check

- [ ] The redirect publishes an event and answers without waiting for the count.
- [ ] My event is a few fields of about 100 bytes, and I worked out the bytes a
      day.
- [ ] My queue keeps events longer than the outage I plan for.
- [ ] My workers batch events, and I worked out the database writes a second.
- [ ] I said what a repeated event does to a count.
- [ ] I worked out the backlog after an hour of downtime and how the workers
      catch up.
