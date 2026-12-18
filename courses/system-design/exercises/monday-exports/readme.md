# Monday exports

Customers can ask for a CSV export of their click data. A worker builds each
file and emails a link. On Monday between 9:00 and 10:00, exports took up to 15
minutes from request to email, though the worker never stopped and no export ran
slower than usual. Someone proposes making the export code faster.

| Part        | Setup                                                         |
| ----------- | ------------------------------------------------------------- |
| Worker      | one, builds one export at a time                              |
| Export time | 9 in 10 take 15 s, 1 in 10 takes 65 s: 20 s on average        |
| Requests    | 2 a minute on average, 2.7 a minute on Monday 9:00 to 10:00   |
| Queue       | hands a request out again if not acknowledged within 30 s     |
| Bad request | one export for a deleted account fails every time and returns |

Fill in each section of `design.md`, then check your design against the points
under `## Check` and tick each one.
