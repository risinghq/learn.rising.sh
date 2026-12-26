# Sharing state

A page of questions should show one answer at a time. You open "Shipping", then
"Returns", and now both are open. You go looking for the line that closes the
other panel. There is none, and when you try to write it, there is nowhere to
put it:

```jsx
function Panel({ title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <section>
      <button onClick={() => setOpen(!open)}>{title}</button>
      {open && <p>{children}</p>}
    </section>
  );
}
```

Each panel keeps its own `open`. A panel cannot read or set another panel's
state, and does not even know there is one. The panels are fine, and the state
is in the wrong place. This lesson is about finding the right one: high enough
that every reader sees it, low enough that a change renders only what depends on
it.

## Lifting state up

Move the state to the closest component that renders both, and pass it down. The
parent keeps which panel is open, and each panel gets `open` and a function to
call:

```jsx
function Panel({ title, open, onToggle, children }) {
  return (
    <section>
      <button onClick={onToggle}>{title}</button>
      {open && <p>{children}</p>}
    </section>
  );
}

function Faq() {
  const [openIndex, setOpenIndex] = useState(0);
  return (
    <>
      <Panel
        title="Shipping"
        open={openIndex === 0}
        onToggle={() => setOpenIndex(0)}
      >
        Orders ship in two days.
      </Panel>
      <Panel
        title="Returns"
        open={openIndex === 1}
        onToggle={() => setOpenIndex(1)}
      >
        Returns are free for 30 days.
      </Panel>
    </>
  );
}
```

`Panel` now holds no state. Its parent decides, and the props describe the
result. One number replaces two booleans, so the two panels cannot both be open:
the bad state cannot be written down.

The data flows down as props, and the changes flow up as calls. The child does
not set the parent's state itself. It calls the function it was given, and the
parent decides what the call means.

```exercise
accordion
```

## Pushing state down

After that, it is tempting to put all state in `App`, where everybody can have
it. The shop page works like that. It has an email field and a list of 10,000
products, and somebody with an old phone tells you that the letters of their
address come late.

The products have nothing to do with the address. But when state changes, React
renders the component that owns it and every component inside it. `App` owns the
email, so each letter renders `App`, then `ProductList`, then every row. Switch
where the state lives and type in the field:

```figure
render-tree
```

On an i7-7700T with the production build, one keystroke with the state in `App`
took 6.39 ms. With the state in `EmailField`, it took 0.03 ms. A 60 Hz frame is
16.7 ms, so the first version spends more than a third of each frame on rows
that did not change, and a slower phone drops keystrokes.

Keep state in the lowest component that every reader sits inside. Here the only
reader is the field:

```jsx
function EmailField() {
  const [email, setEmail] = useState("");
  return <input value={email} onChange={(e) => setEmail(e.target.value)} />;
}

function App() {
  return (
    <>
      <EmailField />
      <ProductList />
    </>
  );
}
```

`React.memo` can also skip the rows. It wraps a component and skips its render
when every prop is equal, by `Object.is`, to the last one. The comparison has a
cost of its own. Rendering unchanged rows took these times on the same laptop:

- 100 rows: 0.53 ms plain, 0.24 ms with `React.memo`.
- 1,000 rows: 2.22 ms plain, 0.92 ms with `React.memo`.
- 10,000 rows: 9.77 ms plain, 5.57 ms with `React.memo`.

Moving the state skipped all of the work. `React.memo` skipped about half of it,
and it breaks as soon as a parent passes a new object or function on each
render. Move the state first, and reach for `memo` when a measurement says a
render is still too slow. In a project that builds with React Compiler, the
compiler skips such renders by itself; these times are without it.

## One source of truth

Formatting a price takes a line, and `Price` would do it on every render. So
somebody kept the result in state, to do it only once:

```jsx
function Price({ usd, currency }) {
  const [text] = useState(format(usd, currency));
  return <span>{text}</span>;
}
```

Guess first. The price shows in dollars. The user picks euros in the parent's
select, so `currency` changes. What does `Price` show?

1. The price in euros.
2. The price in dollars.
3. Dollars for one render, then euros.

<details data-answer="2">
<summary>Result</summary>

The second. `Price` renders again with the new prop, but `text` keeps its first
value.

</details>

`useState` reads its argument on the first render only. Later renders return the
stored value and ignore the argument. So the price shows the first currency
forever, while the parent's select shows another. The currency had two owners,
the parent and the copy, and only one of them heard about the change.

When a value can be computed from props or other state, compute it during the
render, as the lists lesson did with the count of done items. Keep no state for
it. The same holds for anything derived: a count of the filtered items, the
total of a cart, whether a form is valid. Each of those is a line in the render,
and each copy in state needs code to keep it in sync, which is code that can be
wrong.

A prop copied into state is right in one case: the prop is a starting value, and
the component is meant to ignore later changes. Name it to say so, as in
`initialColor`, so the next reader does not expect it to follow the parent.

```exercise
fix-copied-prop
```

## A key starts a component over

You are writing to Ana, and the message is about your boss. Halfway through, you
open your boss's chat to check something. The app renders one chat, for whoever
is open:

```jsx
function Chat({ person }) {
  const [draft, setDraft] = useState("");
  return (
    <label>
      Message to {person.name}
      <input value={draft} onChange={(e) => setDraft(e.target.value)} />
    </label>
  );
}

<Chat person={person} />;
```

What is in the box now?

1. Nothing, because this is another person's chat.
2. Your message to Ana.
3. Nothing, but Ana's message comes back when you return to Ana.

<details data-answer="2">
<summary>Result</summary>

The second. The label says your boss's name, and the box holds what you wrote
about them.

</details>

React does not know that a chat with Ana and a chat with your boss are two
things. It sees a `Chat` before the click and a `Chat` after it, in the same
place in the tree. The same component in the same place keeps its state, and a
new `person` is one more changed prop.

In a list, a key tells React which item is which. It does the same for a single
component:

```jsx
<Chat key={person.id} person={person} />
```

When the key changes, React removes the old `Chat`, with all of its state, and
creates a new one. The box starts empty, and so does any other state `Chat`
holds, now or after someone adds more.

An effect that calls `setDraft("")` when `person` changes looks like it does the
same. It has to name every piece of state, so the next one you add is forgotten.
It also runs after React has already rendered your boss's chat with Ana's
message in it.

The key throws the draft away. If your message should be there when you come
back to Ana, it has to outlive the chat, so lift it: keep one draft per person
in the parent, as in `drafts[person.id]`.

```exercise
fix-chat-draft
```
