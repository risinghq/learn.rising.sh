# Draw a page by hand

Write `toHtml` in `to-html.jsx`. It takes what a component can return and gives
back the page as a text of HTML, without any help from React:

```jsx
function Hello({ name }) {
  return <p className="hello">Hello, {name}</p>;
}

toHtml(<Hello name="Ana" />); // '<p class="hello">Hello, Ana</p>'
```

These are the rules:

- A text is itself, but `&` becomes `&amp;`, `<` becomes `&lt;` and `>` becomes
  `&gt;`. A user called `<b>` must not make the page bold.
- A number is its digits, `0` too.
- `null`, `undefined`, `true` and `false` are nothing, an empty text.
- An array is its items, one after the other.
- An element with a tag, such as `<p>`, is the opening tag, what is inside, and
  the closing tag. The only attribute you need is `className`, which HTML calls
  `class`. Without it, write `<p>`.
- An element with a component is whatever the component returns, called with the
  props of the element.
- `<>…</>` is what is inside. Its type is `Fragment`, which you can import from
  `react`.
- Any other object is an error. Throw one with the message
  `Objects are not valid as a child`.

Tags that are never closed, such as `<br />`, are not in the tests.
