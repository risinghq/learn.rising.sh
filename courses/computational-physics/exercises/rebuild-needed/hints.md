# Hints

1. Two atoms that each move `skin / 2` towards each other close the gap by
   `skin`. That is why the limit is half the skin.
2. `d -= L * np.round(d / L)` applies the minimum image to every row.
3. Compare the length of each row, not its largest component.
