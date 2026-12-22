import { createSignal, onSettled, Show } from "solid-js";

const KEY = "page-error-reload";
const RETRY_MS = 10_000;

function reloadedJustNow(): boolean {
  return Date.now() - Number(sessionStorage.getItem(KEY)) < RETRY_MS;
}

/**
 * A deploy removes the previous build's files, so a tab opened before it cannot load the
 * code of its next page. A full load gets the current build. A page that fails again
 * straight after one shows the message.
 */
export function PageError() {
  const [reloading, setReloading] = createSignal(false);
  onSettled(() => {
    if (reloadedJustNow()) return;
    sessionStorage.setItem(KEY, String(Date.now()));
    setReloading(true);
    location.reload();
  });
  return (
    <Show when={!reloading()}>
      <p>The page could not be loaded.</p>
    </Show>
  );
}
