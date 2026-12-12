import { createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Outline } from "./Outline";
import { useReader } from "./reader";
import { TopBar } from "./TopBar";

/**
 * Every course screen: the top bar, the outline beside the content, and the content.
 * On narrow screens the outline is a sheet the menu button opens; following one of its links
 * or pressing Escape closes it.
 */
export function Page(props: {
  current?: string;
  step?: number;
  children: JSX.Element;
}) {
  const reader = useReader();
  const [open, setOpen] = createSignal(false);
  const closeOnLink = (event: MouseEvent) => {
    if ((event.target as Element).closest("a")) setOpen(false);
  };
  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key === "Escape") setOpen(false);
  };
  const menu = (
    <button
      type="button"
      class="menu-btn narrow"
      aria-expanded={open() ? "true" : "false"}
      aria-controls="outline"
      aria-label={open() ? reader.words.closeOutline : reader.words.openOutline}
      onClick={() => setOpen((value) => !value)}
    >
      <span
        class={{ "menu-icon": true, "is-open": open() }}
        aria-hidden="true"
      />
    </button>
  );
  return (
    <>
      <TopBar menu={menu} />
      <div class="page">
        <aside
          id="outline"
          class="page-nav"
          data-open={open() ? "" : undefined}
          onClick={closeOnLink}
          onKeyDown={closeOnEscape}
        >
          <Outline current={props.current} step={props.step} />
        </aside>
        <main class="page-main">{props.children}</main>
      </div>
    </>
  );
}
