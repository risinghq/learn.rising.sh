# Free minutes of the Open plan

Write `free_minutes(uses, today, cap=10)` for the Open plan: it returns how many
minutes are left in the rolling 28-day window that ends on `today`. Each use is
a `(day, minutes)` pair and counts if it happened in the last 28 days. Uses on
future days do not count.
