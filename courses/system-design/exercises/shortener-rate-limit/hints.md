# Hints

1. A limit protects something. The database takes 120 writes a second at peak:
   how many clients share that, and what share may one take?
2. A counter on each server sees a tenth of a client's requests. The counters
   must live where every server reads them, and the update must be one step.
3. A counter is a key and a number or two. Multiply by the clients, and give the
   key a time to live.
4. For a service whose job is to answer, ask whether a down limiter should stop
   the answers.
