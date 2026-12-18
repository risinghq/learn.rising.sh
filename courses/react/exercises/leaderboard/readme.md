# Build a leaderboard

Write `Leaderboard` in `leaderboard.jsx`. It takes `players`, an array of
`{ id, name, score }`, and renders:

- a select labelled `Sort by` with the options `Score` (value `score`, the
  default) and `Name` (value `name`). By score, the highest comes first and
  players with equal scores go in name order. By name, the order is
  alphabetical;
- a checkbox labelled `Hide players with no points`;
- an ordered list with one item per shown player, written `Ada: 12`;
- a paragraph `Showing <shown> of <total>`.

Keep only what the user chooses in state. The sorted list and the count come
from `players` on every render. The array and its objects are frozen.
