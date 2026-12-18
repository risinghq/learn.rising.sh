# Hints

1. Two pieces of state are enough: the sort order and the checkbox.
2. Build the shown list during the render: `filter`, then `toSorted`. `sort`
   changes the array it is called on, and `players` is frozen.
3. A compare function returns a negative number to put `a` first.
   `b.score - a.score || a.name.localeCompare(b.name)` sorts by score, then by
   name.
4. The count is `shown.length`. A count kept in state misses the next change.
