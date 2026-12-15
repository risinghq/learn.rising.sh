# Hints

1. The redirect only needs to hand the click over. Writing a count to the
   database inside the redirect puts a database write on every click.
2. An event is a code and a time, around 100 bytes. Multiply by the rate for the
   bytes a second, then by 86,400 for a day.
3. A worker can add up many events in memory and write one total per link.
4. At-least-once delivery means an event can arrive twice. Ask whether the
   operation is idempotent, or whether a double count matters.
5. While the workers are down the queue grows at the full event rate.
