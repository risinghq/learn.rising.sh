import { useSearchParams, type RouteDefinition } from "@solidjs/router";
import { Show, createMemo } from "solid-js";
import { getAccount } from "../lib/account";
import { AuthHead, AuthPage } from "../components/AuthPage";
import { PrivateHead } from "../components/PageHead";
import { ProviderButtons } from "../components/ProviderButtons";

export const route = {
  preload: async () => void (await import("../lib/account")).getAccount(),
} satisfies RouteDefinition;

/** Only a path on this site, so the link cannot send a learner elsewhere after sign-in. */
function localPath(value: string | undefined): string {
  return value?.startsWith("/") && !value.startsWith("//") ? value : "/";
}

export default function SignIn() {
  const [search] = useSearchParams<{ return?: string }>();
  const account = createMemo(() => getAccount());
  const returnTo = () => localPath(search.return);
  return (
    <>
      <PrivateHead title="Sign in" />
      <AuthPage>
        <Show
          when={account().learner}
          fallback={
            <>
              <AuthHead title="Sign in">
                See the progress you sync from the rising CLI on every course.
                Lessons and exercises work without an account.
              </AuthHead>
              <ProviderButtons
                providers={account().providers}
                returnTo={returnTo}
              />
            </>
          }
        >
          {(learner) => (
            <>
              <AuthHead title="You're signed in">
                You are signed in as {learner().name}.
              </AuthHead>
              <a class="button tall primary" href={returnTo()}>
                Continue
              </a>
            </>
          )}
        </Show>
      </AuthPage>
    </>
  );
}
