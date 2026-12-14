import { For } from "solid-js";
import { PROVIDER_NAMES, signIn, type Provider } from "../lib/account";
import { ProviderMark } from "./ProviderMark";
import styles from "./ProviderButtons.module.css";

/** `returnTo` is read on click, so it carries the address as it is then. */
export function ProviderButtons(props: {
  providers: Provider[];
  returnTo: () => string;
}) {
  return (
    <div class={styles.providers}>
      <For each={props.providers}>
        {(provider) => (
          <button
            type="button"
            class={["button tall", styles.provider]}
            onClick={() => signIn(provider, props.returnTo())}
          >
            <ProviderMark provider={provider} />
            Continue with {PROVIDER_NAMES[provider]}
          </button>
        )}
      </For>
    </div>
  );
}
