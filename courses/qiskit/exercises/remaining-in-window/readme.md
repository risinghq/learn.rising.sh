# Time remaining in the window

`remaining(uses, today, cap=600)` subtracts all the usage from the cap. Fix it:
count only the uses in the rolling 28-day window that ends `today`. Each use is
a `[date, seconds]` pair with the date in ISO format.
