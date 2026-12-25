# Hints

1. The component always has state of its own. The question on each render is
   whether to use it.
2. A page that passes no `value` gives you `undefined`. Compare with that. `0`
   is a rating the page chose.
3. Work out the current rating in one variable, and let `checked` depend on
   nothing else.
4. The radio buttons need a `name` that no other rating has. The lesson used a
   hook for a name like that.
