# Hints

1. The end of a transition is an event that travels up, like a click. The note
   hears the end of the button's transition as well.
2. In a handler, `event.target` is the element where the event began, and
   `event.currentTarget` is the one with the handler.
3. The note itself could end a transition before anybody dismissed it. Look at
   `leaving` too.
4. `window.matchMedia` takes the condition of an `@media` rule, with its
   brackets, and returns an object whose `matches` is `true` or `false`. Ask it
   at the moment of the click.
