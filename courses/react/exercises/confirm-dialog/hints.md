# Hints

1. A modal opens with a method of the element, so you need the element and a
   place to call the method after React has put it on the page.
2. The effect depends on `open`. It calls one method when `open` is true and
   another when it is not.
3. The element fires `close` each time it closes, whatever the reason. If you
   listen to that one event, no button has to call `onClose`.
4. So the buttons only close the element. `Confirm` calls `onConfirm` first.
