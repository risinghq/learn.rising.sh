import { useLocation } from "@solidjs/router";
import {
  createMemo,
  createSignal,
  Errored,
  Loading,
  onSettled,
  Show,
} from "solid-js";
import {
  getAccount,
  initials,
  PROVIDER_NAMES,
  signOut,
  type Learner,
} from "../lib/account";
import { toggleTheme } from "../lib/preferences";
import { Search } from "./Search";
import {
  BookmarkIcon,
  BrandMark,
  ChevronIcon,
  MoonIcon,
  SunIcon,
} from "./Icons";
import styles from "./SiteHeader.module.css";

export type Mark = {
  on: boolean;
  page: "lesson" | "exercise";
  notes: number;
  toggle: () => void;
};

/** Closes a menu on a press outside `root` or on Escape. */
function dismissOutside(
  root: () => HTMLElement | undefined,
  close: () => void,
) {
  const handle = (event: Event) => {
    if (event instanceof KeyboardEvent && event.key !== "Escape") return;
    if (event.target instanceof Node && root()?.contains(event.target)) return;
    close();
  };
  onSettled(() => {
    document.addEventListener("pointerdown", handle);
    document.addEventListener("keydown", handle);
    return () => {
      document.removeEventListener("pointerdown", handle);
      document.removeEventListener("keydown", handle);
    };
  });
}

export function SiteHeader(props: {
  wide?: boolean;
  account?: boolean;
  mark?: Mark;
}) {
  return (
    <header class={styles.siteHeader}>
      <div class={["page", styles.row, { wide: props.wide }]}>
        <a class={styles.brand} href="/">
          <BrandMark />
          rising.sh <span>/ Learn</span>
        </a>
        <div class={styles.tools}>
          <Errored fallback={null}>
            <Search />
          </Errored>
          <ThemeButton />
          <Show
            when={props.mark}
            fallback={
              <a
                class="icon-button"
                href="/library"
                aria-label="Your library"
                title="Your library"
              >
                <BookmarkIcon />
              </a>
            }
          >
            {(mark) => <BookmarkMenu mark={mark()} />}
          </Show>
          <Show when={props.account ?? true}>
            <Errored
              fallback={
                <a class={["button", styles.signIn]} href="/signin">
                  Sign in
                </a>
              }
            >
              <Loading fallback={<span class={styles.accountSlot} />}>
                <AccountEntry />
              </Loading>
            </Errored>
          </Show>
        </div>
      </div>
    </header>
  );
}

function ThemeButton() {
  return (
    <button
      type="button"
      class={["icon-button", styles.themeButton]}
      aria-label="Switch theme"
      title="Switch theme"
      onClick={toggleTheme}
    >
      <MoonIcon />
      <SunIcon />
    </button>
  );
}

function AccountEntry() {
  const account = createMemo(() => getAccount());
  const location = useLocation();
  const signInHref = () =>
    `/signin?return=${encodeURIComponent(location.pathname)}`;
  return (
    <Show
      when={account().learner}
      fallback={
        <a class={["button", styles.signIn]} href={signInHref()}>
          Sign in
        </a>
      }
    >
      {(learner) => <AccountMenu learner={learner()} />}
    </Show>
  );
}

export function Avatar(props: { learner: Learner; size?: number }) {
  return (
    <span
      class={styles.avatar}
      style={
        props.size
          ? {
              width: `${props.size}px`,
              height: `${props.size}px`,
              "font-size": `${Math.round(props.size * 0.375)}px`,
            }
          : undefined
      }
    >
      <Show when={props.learner.image} fallback={initials(props.learner.name)}>
        {(image) => <img src={image()} alt="" referrerpolicy="no-referrer" />}
      </Show>
    </span>
  );
}

function BookmarkMenu(props: { mark: Mark }) {
  const [open, setOpen] = createSignal(false);
  const [root, setRoot] = createSignal<HTMLElement>();
  dismissOutside(root, () => setOpen(false));
  return (
    <div class={styles.account} ref={setRoot}>
      <button
        type="button"
        class="icon-button"
        aria-label="Your library"
        title="Your library"
        aria-expanded={open() ? "true" : "false"}
        onClick={() => setOpen(!open())}
      >
        <BookmarkIcon filled={props.mark.on} />
      </button>
      <Show when={open()}>
        <div class={[styles.menu, styles.markMenu]} role="menu">
          <button
            type="button"
            class={styles.menuItem}
            role="menuitem"
            onClick={() => props.mark.toggle()}
          >
            {props.mark.on
              ? "Remove the bookmark"
              : `Bookmark this ${props.mark.page}`}
          </button>
          <a class={styles.menuItem} role="menuitem" href="/library">
            Library
            <Show when={props.mark.notes > 0}>
              <span class={styles.menuCount}>
                {props.mark.notes} {props.mark.notes === 1 ? "note" : "notes"}{" "}
                here
              </span>
            </Show>
          </a>
        </div>
      </Show>
    </div>
  );
}

function AccountMenu(props: { learner: Learner }) {
  const [open, setOpen] = createSignal(false);
  const [root, setRoot] = createSignal<HTMLElement>();
  dismissOutside(root, () => setOpen(false));
  return (
    <div class={styles.account} ref={setRoot}>
      <button
        type="button"
        class={styles.accountButton}
        aria-label="Account"
        aria-expanded={open() ? "true" : "false"}
        onClick={() => setOpen(!open())}
      >
        <Avatar learner={props.learner} />
        <ChevronIcon size={14} />
      </button>
      <Show when={open()}>
        <div class={styles.menu} role="menu">
          <div class={styles.menuHead}>
            <Avatar learner={props.learner} size={36} />
            <div>
              <p class={styles.menuName}>{props.learner.name}</p>
              <Show when={props.learner.provider}>
                {(provider) => (
                  <p class={styles.menuProvider}>
                    Signed in with {PROVIDER_NAMES[provider()]}
                  </p>
                )}
              </Show>
            </div>
          </div>
          <a class={styles.menuItem} role="menuitem" href="/profile">
            Profile
          </a>
          <button
            type="button"
            class={styles.menuItem}
            role="menuitem"
            onClick={signOut}
          >
            Sign out
          </button>
        </div>
      </Show>
    </div>
  );
}
