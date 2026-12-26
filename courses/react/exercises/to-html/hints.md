# Hints

1. `toHtml` calls itself. What is inside a tag can be anything that `toHtml`
   takes, so give it `props.children`.
2. Go through the kinds one at a time, the simple ones first, and return as soon
   as you know the answer: nothing, text, number, array. What is left is an
   object.
3. `typeof element.type` is `"string"` for a tag and `"function"` for a
   component.
4. `isValidElement` from `react` tells an element from any other object.
5. Replace `&` before the other two. If you do it last, it also changes the `&`
   you have just written.
