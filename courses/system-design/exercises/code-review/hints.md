# Hints

1. A hash of different inputs collides like random codes. Compare 6 billion
   links with 62⁶ ≈ 5.7 × 10¹⁰ codes, and count collisions with n²/2M.
2. Ask what the store does when the key already exists and the write is a plain
   put.
3. Hashing the same URL again gives the same code. A retry has to change the
   input or drop the hash.
4. `0` and `O`, `1`, `l` and `I` look alike in many fonts. Count what is left,
   and how long a code must be to keep the space nearly empty.
