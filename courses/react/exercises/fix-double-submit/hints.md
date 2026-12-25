# Hints

1. In the browser's inspector the two forms are beside each other. In the code,
   look at what `<CategoryForm>` is inside of.
2. An event from a portal goes up through the components, not through the
   elements of the page. A submit is an event too.
3. `event.preventDefault()` tells the browser not to load the page again.
   Another method of the event keeps it from going further up.
