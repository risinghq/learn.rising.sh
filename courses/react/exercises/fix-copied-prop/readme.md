# Fix the prices that never change

`Menu` in `fix-copied-prop.jsx` lists items with their prices and has a
`Currency` select. The first render shows dollars. Pick another currency and
every price still reads USD. Give the menu a new price and the old one stays.

Fix `Price` so that it always shows the amount for its current props, written
like `11.25 PEN`.
