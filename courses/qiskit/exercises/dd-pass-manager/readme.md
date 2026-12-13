# Pass manager with DD

Fill `dd_pm` with **two passes**, in this order: `ALAPScheduleAnalysis` and
`PadDynamicalDecoupling`. Both take `target=target`. The second also takes
`dd_sequence` with the X, X sequence. The circuit `scheduled` already has times
assigned. Watch out: the timing analysis goes before the padding. In the other
order, the padding does not know how long each wait lasts.
