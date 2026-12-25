# Hints

1. After the component has run, the `<button>` has one `onClick`. Work out which
   one, from the order of the attributes.
2. Moving `{...rest}` up only changes who loses. Both functions have to run, so
   one function has to call the other.
3. Take `onClick` out of the props by name, beside `children`, so it is no
   longer in `rest`. Call it in your own handler, and only if there is one.
