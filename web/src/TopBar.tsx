import { Match, Show, Switch } from "solid-js";
import type { JSX } from "@solidjs/web";
import { INSTALL_URL } from "./install";
import { href, useReader } from "./reader";

/**
 * The bar above every course screen: brand, course crumb, and one quiet state on the right.
 * Locally the state is the connection to `rising read`; on the public copy it is the read-only
 * note, which drops to its own line on narrow screens.
 */
export function TopBar(props: { menu?: JSX.Element }) {
  const reader = useReader();
  const words = () => reader.words;
  return (
    <>
      <header class="topbar">
        {props.menu}
        <a class="brand" href={reader.progress ? href(reader.base) : "/"}>
          rising
        </a>
        <span class="sep">/</span>
        <a class="crumb" href={href(reader.base)}>
          {reader.course.title}
        </a>
        <span class="grow" />
        <Switch>
          <Match when={reader.progress}>
            {(progress) => (
              <span
                class="conn"
                data-state={progress().connected() ? "online" : "offline"}
                title={
                  progress().connected()
                    ? undefined
                    : words().offlineHint(reader.course.slug)
                }
                role="status"
              >
                <span class="wide">
                  {progress().connected() ? words().connected : words().offline}
                </span>
                <span class="narrow">
                  {progress().connected()
                    ? words().connected
                    : words().offlineShort}
                </span>
              </span>
            )}
          </Match>
          <Match when={!reader.progress}>
            <span class="ro-note wide">
              <ReadOnlyLine />
            </span>
          </Match>
        </Switch>
      </header>
      <Show when={!reader.progress}>
        <div class="ro-bar narrow">
          {/* One flex item, so the spaces around the link survive. */}
          <span>
            <ReadOnlyLine />
          </span>
        </div>
      </Show>
    </>
  );
}

function ReadOnlyLine() {
  const reader = useReader();
  const words = () => reader.words;
  return (
    <>
      {words().readOnlyLine} · <a href={INSTALL_URL}>{words().installRising}</a>{" "}
      {words().toDoExercises}
    </>
  );
}
