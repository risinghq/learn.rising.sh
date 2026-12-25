# Hints

1. The state is which seats are picked. The names of all the seats follow from
   `rows` and `seatsPerRow`, so build that array in the render.
2. `rows.flatMap((row) => …)` puts the seats of every row in one array.
   `Array.from({ length: seatsPerRow }, (_, i) => …)` makes the seats of one.
3. For the text, go through all the seats and keep the picked ones. They are
   already in the order of the map.
4. The `style` prop takes an object, and a name with dashes needs quotes:
   `style={{ "--…": … }}`.
