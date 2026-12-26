# Fix the note that would not leave

`Note` fades out before it goes. **Dismiss** marks it as leaving, the stylesheet
fades it, and when the transition ends, the note calls `onGone` and the page
removes it.

Two people wrote to you:

- "I moved the mouse over the button and the note was gone. I had not read it."
- "I press Dismiss and nothing happens. I have reduced motion turned on."

This is the stylesheet, and it is right:

```css
.note {
  transition: opacity 200ms;
}

.note.leaving {
  opacity: 0;
}

.note button {
  transition: background 100ms;
}

@media (prefers-reduced-motion: reduce) {
  .note {
    transition: none;
  }
}
```

Fix `fix-stuck-note.jsx`. The note calls `onGone` when its own fade has ended
after a Dismiss, and at no other time. For someone who asked for reduced motion
there is no fade, so Dismiss calls it at once.
