// /device: where `rising login` sends the learner. They sign in, see the code their terminal
// showed, and approve or deny it. Approval lets the terminal's poll at /api/auth/device/token
// return a session token.
import { Title } from "@solidjs/meta";
import { useSearchParams, type RouteDefinition } from "@solidjs/router";
import type { JSX } from "@solidjs/web";
import { createMemo, createSignal, For } from "solid-js";
import { cleanCode, getDevice, type DeviceState } from "../lib/device";
import type { Provider } from "../server/auth";
import { ThemeButton } from "../Parts";
import { catalog, device } from "../words";

export const route = {
  preload: ({ location }) =>
    void getDevice(cleanCode(location.query.user_code?.toString() ?? "")),
} satisfies RouteDefinition;

type Outcome = "approved" | "denied" | "failed";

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
      <Title>{device.title} · rising</Title>
      <header class="dash-top">
        <a class="brand" href="/">
          rising
        </a>
        <span class="grow" />
        <ThemeButton label={catalog.theme} />
      </header>
      <main class="device">
        <h1 class="dash-title">{device.title}</h1>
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
  const who = <p class="device-who">{device.signedInAs(state.name)}</p>;
  if (outcome) return [who, <p class="device-note">{device[outcome]}</p>];
  if (state.kind === "ask") return [who, <CodeForm />];
  if (state.kind === "pending")
    return [
      who,
      <p>{device.pendingLead}</p>,
      <p class="device-code">{state.code.replace(/^(.{4})(.+)$/, "$1-$2")}</p>,
      <p class="device-warning">{device.warning}</p>,
      <div class="device-actions">
        <button class="device-approve" onClick={() => decide(state.code, true)}>
          {device.approve}
        </button>
        <button class="device-deny" onClick={() => decide(state.code, false)}>
          {device.deny}
        </button>
      </div>,
    ];
  return [who, <p class="device-note">{device[state.kind]}</p>, <CodeForm />];
}

/** A plain GET form: the code lands in the address, and the page reads it from there. */
function CodeForm() {
  return (
    <form class="device-form" method="get" action="/device">
      <label for="user_code">{device.askLead}</label>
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
        <button type="submit">{device.next}</button>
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
      <p>{device.signInLead}</p>
      <div class="device-actions">
        <For each={props.providers}>
          {(provider) => (
            <button onClick={() => signIn(provider)}>{device[provider]}</button>
          )}
        </For>
      </div>
    </>
  );
}
