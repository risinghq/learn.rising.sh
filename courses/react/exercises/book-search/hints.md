# Hints

1. You have written most of the parts in earlier exercises: a cache, a boundary,
   a debounce and a list in `localStorage`. Copy them into the folder and import
   them.
2. There are two texts. One is in the field and changes with every key. The
   other is what you search for, and it changes when the typing stops.
3. The cache has to live as long as the page. `useState` with a function makes
   something once and keeps it.
4. If "Searching…" replaces the old results, the change of the search is not in
   a transition, or the `Suspense` is a new one. A new key above it makes a new
   one.
5. If an error stays when you search for something else, the boundary still
   remembers it. What starts a component over?
6. "Try again" needs two things: a cache without the failed promise, and a
   boundary that starts over.
7. Keep whole books in the reading list, not only their ids. The results they
   came from will be gone.
