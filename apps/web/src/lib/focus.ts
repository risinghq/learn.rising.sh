/** Moves the focus to text, for when the control that was used is gone. */
export function focusText(node: HTMLElement | null | undefined) {
  if (!node) return;
  if (!node.hasAttribute("tabindex")) node.tabIndex = -1;
  node.focus({ preventScroll: true });
}

export const focusTitle = () =>
  focusText(document.querySelector<HTMLElement>("main h1"));
