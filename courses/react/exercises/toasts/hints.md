# Hints

1. The state is an array of messages in the provider, each with an id. Two
   messages can have the same text, so the text is not the id.
2. Make a component for one message. It can then have an effect with one timer,
   and the cleanup clears it.
3. If a new message restarts the old timers, look at the effect's dependencies.
   A function made during the render of the provider is a new one every time.
   Pass the message its `id` and a function that stays the same.
4. Keep "the pointer is here" and "the focus is here" in state. With either of
   them true, the effect starts no timer.
5. In React, `onFocus` and `onBlur` on an element also hear the elements inside
   it.
