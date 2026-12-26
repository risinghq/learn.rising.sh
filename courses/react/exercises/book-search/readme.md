# Find a book, keep it for later

Write `BookSearch` in `book-search.jsx`, a page that searches while you type and
keeps a reading list. It takes two props:

- `searchBooks`, a function that takes a text and returns a promise of an array
  of books, such as `[{ id: "OL1", title: "Dune", author: "Frank Herbert" }]`.
- `pause`, how many milliseconds to wait after the last key. It is `300` if the
  page does not pass it.

**The field** has the label `Search books`. When the user has stopped typing for
`pause` milliseconds, the page asks for the text in the field, without the
spaces around it. An empty field asks nothing, and the page says
`Type a title or an author`.

**The results** are a `<ul aria-label="Results">`. Each item holds a `<span>`
such as `Dune, Frank Herbert` and a button `Save Dune`, with
`aria-pressed="true"` when the book is on the reading list. Another click on it
takes the book off the list.

- While the first search is running, the page says `Searching…`.
- During a later search, the old results stay. The element around them has
  `aria-busy="true"` until the new ones are there, and `aria-busy="false"` the
  rest of the time.
- The results are always those of the last search, even if an older answer
  arrives later.
- With no book found, the page says `No books found for “xyzzy”`.
- A search that has its answer is not sent again when the user returns to it.

**A search that fails** shows a `role="alert"` with the text
`The search did not work` and a button `Try again`, which sends the search once
more. Searching for something else must work too. The field and the reading list
stay on the page all the time.

**The reading list** is a `<ul aria-label="Reading list">`. Each item holds a
`<span>` like the one in the results and a button `Remove Dune`. The list stays
after a reload, in `localStorage` under the key `reading-list`.
