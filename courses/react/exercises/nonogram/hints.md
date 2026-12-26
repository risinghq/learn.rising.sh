# Hints

1. One piece of state is enough. Before you add a second one, ask whether you
   can work it out from the first.
2. Undo is easy when you still have every earlier grid. Keep them all in an
   array. The grid on the page is the last one.
3. Each move adds a new grid. If Undo changes nothing, your grids are all the
   same array, so look at how you make the next one.
4. Write one function that takes a line of squares and returns its clue as text.
   Use it for the picture and for what the player filled, and compare the two.
5. A column is the square at the same place of every row. Turn the rows into
   columns once, and the function for lines works for both.
6. Do not compare the squares with the picture. Some clues have more than one
   answer.
