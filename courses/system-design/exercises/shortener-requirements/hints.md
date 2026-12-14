# Hints

1. Functional requirements are verbs a user does: create, open. Non-functional
   ones are qualities with a number: how fast an opened link must redirect, how
   much of the time the service answers.
2. A 30-day month has 30 × 86,400 = 2,592,000 seconds, about 2.6 × 10⁶. Divide
   the links created per month by it.
3. Reads are writes times the opens per link. Storage is links per month × 12 ×
   5 × the bytes per link.
