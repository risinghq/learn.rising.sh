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
  type Learner,
} from "../lib/account";
import { focusText } from "../lib/focus";
import { toggleTheme } from "../lib/preferences";
import { followAccount, signOut } from "../lib/shelf";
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
  open: boolean;
  toggle: () => void;
};

/** Closes a menu on a press outside `root` or on Escape. */
function dismissable(root: () => HTMLElement | undefined, close: () => void) {
  const press = (event: PointerEvent) => {
    if (event.target instanceof Node && root()?.contains(event.target)) return;
    close();
  };
  const key = (event: KeyboardEvent) => {
    if (event.key === "Escape") close();
  };
  onSettled(() => {
    document.addEventListener("pointerdown", press);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", press);
      document.removeEventListener("keydown", key);
    };
  });
}

/** The router takes over a link to `#main` and moves the page without the focus. */
function skip(event: MouseEvent) {
  event.preventDefault();
  const main = document.querySelector<HTMLElement>("main");
  focusText(main);
  main?.scrollIntoView();
}

export function SiteHeader(props: {
  wide?: boolean;
  account?: boolean;
  mark?: Mark;
}) {
  return (
    <header class={styles.siteHeader}>
      <a class={["button", styles.skip]} href="#main" onClick={skip}>
        Skip to content
      </a>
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
            {(mark) => (
              <button
                type="button"
                class="icon-button"
                aria-label="Your notes"
                title="Your notes"
                aria-expanded={mark().open ? "true" : "false"}
                onClick={() => mark().toggle()}
              >
                <BookmarkIcon filled={mark().on} />
              </button>
            )}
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
  followAccount(account);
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

export function Avatar(props: { learner: Omit<Learner, "id">; size?: number }) {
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

function AccountMenu(props: { learner: Learner }) {
  const [open, setOpen] = createSignal(false);
  const [root, setRoot] = createSignal<HTMLElement>();
  let button: HTMLButtonElement | undefined;
  dismissable(root, () => {
    const panel = root();
    // The panel goes away, so the focus it holds returns to the button first.
    if (open() && panel?.contains(document.activeElement)) button?.focus();
    setOpen(false);
  });
  return (
    <div class={styles.account} ref={setRoot}>
      <button
        ref={(node) => (button = node)}
        type="button"
        class={styles.accountButton}
        aria-expanded={open() ? "true" : "false"}
        onClick={() => setOpen(!open())}
      >
        <Avatar learner={props.learner} />
        <span class="visually-hidden"> Account</span>
        <ChevronIcon size={14} />
      </button>
      <Show when={open()}>
        <div class={styles.menu}>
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
          <a class={styles.menuItem} href="/profile">
            Profile
          </a>
          <button type="button" class={styles.menuItem} onClick={signOut}>
            Sign out
          </button>
        </div>
      </Show>
    </div>
  );
}
