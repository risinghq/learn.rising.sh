# Hints

1. Count the shots that are ideal and subtract them from the total, as a
   proportion.
2. A string is ideal if all its characters are equal: `len(set(string)) == 1`.
3. Return `1 - ideal / total`, with the total as the sum of the values of
   `counts`.
