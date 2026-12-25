# The comment that disappears

`Comments` in `fix-lost-comment.jsx` shows the comments under a photo. `Post`
sends the text to the server, and when the server has given the comment an id,
it joins the list.

It works when you test it. On a slow phone, people who post two comments quickly
see the first one appear, and then the second one takes its place. After a
reload, both are there.

Find why a comment leaves the list, and keep them all.
