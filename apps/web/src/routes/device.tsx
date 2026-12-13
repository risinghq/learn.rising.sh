import { Title } from "@solidjs/meta";
import { useSearchParams, type RouteDefinition } from "@solidjs/router";
import type { JSX } from "@solidjs/web";
import { createMemo, createSignal, For } from "solid-js";
import { cleanCode, getDevice, type DeviceState } from "../lib/device";
import type { Provider } from "../server/auth";
import { ThemeButton } from "../components/Parts";

export const route = {
  preload: ({ location }) =>
    void getDevice(cleanCode(location.query.user_code?.toString() ?? "")),
} satisfies RouteDefinition;

type Outcome = "approved" | "denied" | "failed";

const NOTES: Record<Outcome | "done" | "invalid" | "expired", string> = {
  approved:
    "Done. Go back to your terminal: rising is now connected to your account.",
  denied: "You denied access. The terminal is not connected.",
  failed: "That didn't work. Reload the page and try again.",
  done: "This code was already used. If that wasn't you, run rising logout in your terminal.",
  invalid:
    "That code doesn't exist. Check that it is the one your terminal shows.",
  expired: "That code expired. Run rising login again to get a new one.",
};

const PROVIDERS: Record<Provider, string> = {
  github: "Continue with GitHub",
  google: "Continue with Google",
};

export default function Device() {
  const [search] = useSearchParams<{ user_code?: string }>();
  const code = () => cleanCode(search.user_code ?? "");
  const state = createMemo(() => getDevice(code()));
  const [outcome, setOutcome] = createSignal<Outcome>();

  async function decide(userCode: string, approve: boolean) {
    const path = approve ? "approve" : "deny";
    const response = await fetch(`/api/auth/device/${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userCode }),
    });
    setOutcome(response.ok ? (approve ? "approved" : "denied") : "failed");
  }

  return (
    <div class="dash">
      <Title>Connect your terminal · rising</Title>
      <header class="dash-top">
        <a class="brand" href="/">
          rising
        </a>
        <span class="grow" />
        <ThemeButton />
      </header>
      <main class="device">
        <h1 class="dash-title">Connect your terminal</h1>
        {view(state(), outcome(), decide)}
      </main>
    </div>
  );
}

function view(
  state: DeviceState,
  outcome: Outcome | undefined,
  decide: (code: string, approve: boolean) => void,
): JSX.Element {
  if (state.kind === "signed-out")
    return <SignIn providers={state.providers} />;
  const who = <p class="device-who">Signed in as {state.name}.</p>;
  if (outcome) return [who, <p class="device-note">{NOTES[outcome]}</p>];
  if (state.kind === "ask") return [who, <CodeForm />];
  if (state.kind === "pending")
    return [
      who,
      <p>
        rising, in your terminal, asks for access to your account with this
        code:
      </p>,
      <p class="device-code">{state.code.replace(/^(.{4})(.+)$/, "$1-$2")}</p>,
      <p class="device-warning">
        Approve only if you ran rising yourself and your terminal shows this
        same code. If someone sent you this link, deny it.
      </p>,
      <div class="device-actions">
        <button class="device-approve" onClick={() => decide(state.code, true)}>
          Approve
        </button>
        <button class="device-deny" onClick={() => decide(state.code, false)}>
          Deny
        </button>
      </div>,
    ];
  return [who, <p class="device-note">{NOTES[state.kind]}</p>, <CodeForm />];
}

/** A plain GET form: the code lands in the address, and the page reads it from there. */
function CodeForm() {
  return (
    <form class="device-form" method="get" action="/device">
      <label for="user_code">
        Enter the code rising shows in your terminal.
      </label>
      <div class="device-row">
        <input
          id="user_code"
          name="user_code"
          autocomplete="off"
          autocapitalize="characters"
          spellcheck={false}
          placeholder="ABCD-2345"
          required
        />
        <button type="submit">Continue</button>
      </div>
    </form>
  );
}

/** Social sign-in comes back to this same address, code included. */
async function signIn(provider: Provider) {
  const response = await fetch("/api/auth/sign-in/social", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      provider,
      callbackURL: location.pathname + location.search,
    }),
  });
  const { url } = (await response.json()) as { url?: string };
  if (url) location.assign(url);
}

function SignIn(props: { providers: Provider[] }) {
  return (
    <>
      <p>Sign in to keep your progress in your account.</p>
      <div class="device-actions">
        <For each={props.providers}>
          {(provider) => (
            <button onClick={() => signIn(provider)}>
              {PROVIDERS[provider]}
            </button>
          )}
        </For>
      </div>
    </>
  );
}
