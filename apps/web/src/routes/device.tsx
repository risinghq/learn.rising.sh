import { useSearchParams, type RouteDefinition } from "@solidjs/router";
import type { JSX } from "@solidjs/web";
import { Show, createMemo, createSignal, flush } from "solid-js";
import { cleanCode, getDevice } from "../lib/device";
import { focusTitle } from "../lib/focus";
import { PROVIDER_NAMES, getAccount, type Learner } from "../lib/account";
import { AuthBadge, AuthHead, AuthPage } from "../components/AuthPage";
import { Command } from "../components/Copy";
import { PrivateHead } from "../components/PageHead";
import { ProviderButtons } from "../components/ProviderButtons";
import { Avatar } from "../components/SiteHeader";
import styles from "./device.module.css";

export const route = {
  preload: async ({ location }) => {
    const [account, device] = await Promise.all([
      import("../lib/account"),
      import("../lib/device"),
    ]);
    void account.getAccount();
    void device.getDevice(
      device.cleanCode(location.query.user_code?.toString() ?? ""),
    );
  },
} satisfies RouteDefinition;

type Outcome = "approved" | "denied" | "failed";

export default function Device() {
  const [search] = useSearchParams<{ user_code?: string }>();
  const state = createMemo(() => getDevice(cleanCode(search.user_code ?? "")));
  const account = createMemo(() => getAccount());
  const [outcome, setOutcome] = createSignal<Outcome>();

  async function decide(userCode: string, approve: boolean) {
    const response = await fetch(
      `/api/auth/device/${approve ? "approve" : "deny"}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ userCode }),
      },
    );
    setOutcome(response.ok ? (approve ? "approved" : "denied") : "failed");
    flush();
    focusTitle();
  }

  function view(): JSX.Element {
    const current = state();
    const name = account().learner?.name ?? "";
    if (current.kind === "signed-out")
      return (
        <>
          <AuthHead title="Connect your terminal">
            Sign in to connect rising to your account. Your terminal waits while
            you do.
          </AuthHead>
          <ProviderButtons
            providers={current.providers}
            returnTo={() => location.pathname + location.search}
          />
        </>
      );
    const decided = outcome();
    if (decided === "approved")
      return (
        <>
          <AuthBadge tone="good" />
          <AuthHead title="Code accepted">
            Return to your terminal. rising is signed in as {name} and will sync
            your progress. You can close this tab.
          </AuthHead>
        </>
      );
    if (decided === "denied")
      return (
        <AuthHead title="Request cancelled">
          Nothing was connected. If you did not run rising yourself, you can
          ignore the request.
        </AuthHead>
      );
    if (decided === "failed")
      return (
        <>
          <AuthBadge tone="bad" />
          <AuthHead title="That didn't work">
            Nothing was connected. Reload the page and try again.
          </AuthHead>
        </>
      );
    if (current.kind === "ask")
      return (
        <>
          <AuthHead title="Connect your terminal">
            Enter the code rising printed in your terminal.
          </AuthHead>
          <CodeForm />
        </>
      );
    if (current.kind === "pending") {
      const code = current.code;
      return (
        <>
          <AuthHead title="Connect your terminal">
            Check that this code matches the one rising printed in your
            terminal. If someone sent you this link, cancel.
          </AuthHead>
          <div class={styles.code}>{code.replace(/^(.{4})(.+)$/, "$1-$2")}</div>
          <Show when={account().learner}>
            {(learner) => <Who learner={learner()} />}
          </Show>
          <div class={styles.actions}>
            <button
              type="button"
              class="button primary tall"
              onClick={() => decide(code, true)}
            >
              Confirm
            </button>
            <button
              type="button"
              class="button tall"
              onClick={() => decide(code, false)}
            >
              Cancel
            </button>
          </div>
        </>
      );
    }
    if (current.kind === "expired")
      return (
        <>
          <AuthBadge tone="bad" />
          <AuthHead title="This code has expired">
            Nothing was connected. Run this again in your terminal to get a new
            code:
          </AuthHead>
          <Command lines={["rising login"]} />
        </>
      );
    if (current.kind === "done")
      return (
        <AuthHead title="This code was already used">
          If that wasn't you, run <code class="inline-code">rising logout</code>{" "}
          in your terminal.
        </AuthHead>
      );
    return (
      <>
        <AuthHead title="Code not found">
          Check that it is the code your terminal shows, and enter it again.
        </AuthHead>
        <CodeForm />
      </>
    );
  }

  return (
    <>
      <PrivateHead title="Connect your terminal" />
      <AuthPage>{view()}</AuthPage>
    </>
  );
}

function Who(props: { learner: Learner }) {
  return (
    <div class={styles.who}>
      <Avatar learner={props.learner} size={28} />
      <span>
        Signing in as <strong>{props.learner.name}</strong>
        {props.learner.provider &&
          ` with ${PROVIDER_NAMES[props.learner.provider]}`}
      </span>
    </div>
  );
}

/** A plain GET form: the code lands in the address, and the page reads it from there. */
function CodeForm() {
  return (
    <form class={styles.form} method="get" action="/device">
      <label class="visually-hidden" for="user_code">
        Code
      </label>
      <input
        id="user_code"
        class={styles.field}
        name="user_code"
        autocomplete="off"
        autocapitalize="characters"
        spellcheck="false"
        placeholder="ABCD-2345"
        required
      />
      <button type="submit" class="button primary tall">
        Continue
      </button>
    </form>
  );
}
