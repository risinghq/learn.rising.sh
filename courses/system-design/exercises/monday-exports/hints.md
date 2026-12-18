# Hints

1. Busy share is the arrival rate divided by what the worker finishes. At 20 s
   an export, one worker finishes 3 a minute.
2. Time in system is the service time divided by the share of time the worker is
   idle.
3. A request is handed out again when its timeout runs out, whether or not a
   worker is still on it. Count how often a 65 s export runs.
4. A faster export lowers the service time a little. A second worker halves the
   busy share. Compare what each does on the curve.
