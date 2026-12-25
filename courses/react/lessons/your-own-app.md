# Your own app

You make an empty folder, write a component in `App.jsx`, load it from an
`index.html` with a `<script>` tag and open the page. It is white. The console
says:

```text
Uncaught SyntaxError: Unexpected token '<'
```

The component is fine. The browser reads JavaScript, and `<h1>` is not
JavaScript. So far `rising` and the playgrounds have translated your JSX without
telling you. In a project of your own, that is the job of a build tool.

In this lesson you start a project and build an app in it that splits the costs
of a trip. It is the longest exercise of the course, and it uses nearly
everything before it.

## Start a project

Vite is a build tool that translates JSX, serves your page while you work and
packs it for the web at the end. Create a project with its React template:

```sh
bun create vite trip --template react
cd trip
bun install
bun run dev
```

If the first command offers to install and start the project for you, you can
accept and skip the other three. Open the address it prints, usually
`http://localhost:5173`. Change some text in `src/App.jsx` and save it. The page
changes without a reload.

Three files take you from an address to a component:

- `index.html` is the page. Its body holds an empty `<div id="root">` and a
  script tag for `main.jsx`.
- `src/main.jsx` finds that `div` and tells React to render `<App />` in it. It
  also wraps `App` in `<StrictMode>`, which is why your effects run twice here.
- `src/App.jsx` is your first component. The page in it is a sample. Delete it
  when you like.

The template sets up a linter too. `bun run lint` finds the mistakes with hooks
that this course has shown you, such as a missing dependency.

## Decide what to remember

The app shows a form, the list of expenses and what each person is owed. Before
writing any of it, decide what is state. Each piece of state is something you
have to keep right, so you want few.

Ana, Luis and Mei share a trip. Ana pays 30.00 for a taxi. Each person's share
is 10.00, so Ana is owed 20.00, and Luis and Mei owe 10.00 each.

Which of these must be in state?

1. The expenses, the total of each person and which expense is being edited.
2. The expenses and which expense is being edited.
3. The expenses, the total of each person and whether anyone owes money.

<details data-answer="2">
<summary>Result</summary>

The second. The totals follow from the expenses, and so does whether anyone owes
money. Compute them in the render. If you stored them, deleting an expense would
have to correct them too.

</details>

The form has state of its own as well: the text in its fields and the error. It
belongs in the form, because nothing else reads it. When the user edits another
expense, the form has to start over with other values, and you have seen what
does that.

Build it in small steps, and look at the page after each one:

1. The form and the list, with Add.
2. The balances.
3. The errors, and where the focus goes.
4. Delete, then Edit.
5. Saving to `localStorage`.

## Build it

The exercise goes inside your project, so that Vite shows it and `rising` checks
it. From the `trip` folder:

```sh
cd src
rising pull react/trip-expenses
```

You get a new folder, `src/react/trip-expenses`, with the start of `Trip` in it.
Render it: replace what is in `src/App.jsx` with this.

```jsx
import { Trip } from "./react/trip-expenses/trip-expenses.jsx";

export default function App() {
  return <Trip people={["Ana", "Luis", "Mei"]} />;
}
```

Keep `bun run dev` running and the page open. In another terminal, go to
`src/react/trip-expenses` and run `rising watch`. It runs the tests each time
you save. Test 1 wants both lists on the page, so it passes only after step 2.

`Trip` may use other files. Put them in the same folder, next to it, and import
them as usual. That works for a `.css` file too, and the tests do not look at
your styles, so make it look the way you want.

```exercise
trip-expenses
```

## Put it online

The dev server is only for you. This command writes the finished app to `dist`:

```sh
bun run build
```

You get an HTML file, a JavaScript file and your styles, with the JSX already
translated. Any host that serves files can serve that folder, and
`bun run preview` shows it on your computer first.

The expenses stay in the browser that typed them. Luis will not see what Ana
adds. For that the app needs a server, and a request in an effect or a library
that does it for you.

You now have a project that is yours. Change it. Let people join the trip, split
an expense between two of them, or work out the fewest payments that settle
everything.
