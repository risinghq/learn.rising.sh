# Hints

1. Start from every occupied site in the top row. Spread to occupied neighbours
   until nothing new appears.
2. Keep a separate `seen` array. The input must stay as it was.
3. Check the bottom row of `seen`. Diagonal neighbours do not connect.
4. A one-row grid spans when any site is occupied.
