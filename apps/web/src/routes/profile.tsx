import type { RouteDefinition } from "@solidjs/router";
import { For, Show, createMemo } from "solid-js";
import { Avatar, SiteHeader } from "../components/SiteHeader";
import { CourseArt, ProgressGrid, startedOf } from "../components/Catalog";
import { issuedOn } from "../components/CertificateSheet";
import { PrivateHead } from "../components/PageHead";
import { PROVIDER_NAMES } from "../lib/account";
import { signOut } from "../lib/shelf";
import { certificateHref } from "../lib/certificate";
import { getCards } from "../lib/courses";
import { getProfile, type Profile } from "../lib/profile";
import { getStandings } from "../lib/progress";
import styles from "./profile.module.css";

export const route = {
  preload: async () => {
    const [profile, courses, progress] = await Promise.all([
      import("../lib/profile"),
      import("../lib/courses"),
      import("../lib/progress"),
    ]);
    void profile.getProfile();
    void courses.getCards();
    void progress.getStandings();
  },
} satisfies RouteDefinition;

const MONTH = new Intl.DateTimeFormat("en", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function plural(n: number, noun: string): string {
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}

export default function ProfilePage() {
  const profile = createMemo(() => getProfile());
  return (
    <>
      <PrivateHead title="Profile" />
      <SiteHeader />
      <main class={["page", styles.profile]}>
        <Show when={profile()} fallback={<SignedOut />}>
          {(current) => <Signed profile={current()} />}
        </Show>
      </main>
    </>
  );
}

function SignedOut() {
  return (
    <div class={styles.empty}>
      <h1>Your profile</h1>
      <p>Sign in to see your progress and certificates.</p>
      <a class="button primary tall" href="/signin?return=/profile">
        Sign in
      </a>
    </div>
  );
}

function Signed(props: { profile: Profile }) {
  const cards = createMemo(() => getCards());
  const standings = createMemo(() => getStandings());
  const started = () => startedOf(cards(), standings());
  const cardOf = (slug: string) => cards()?.find((card) => card.slug === slug);
  return (
    <>
      <aside class={styles.identity}>
        <Avatar learner={props.profile} size={96} />
        <h1>{props.profile.name}</h1>
        <p>Joined {MONTH.format(new Date(props.profile.joined))}</p>
        <Show when={props.profile.provider}>
          {(provider) => <p>Linked with {PROVIDER_NAMES[provider()]}</p>}
        </Show>
        <button type="button" class="button" onClick={signOut}>
          Sign out
        </button>
      </aside>
      <div class={styles.content}>
        <section class={styles.section}>
          <h2>Courses</h2>
          <Show
            when={started().length > 0}
            fallback={
              <p class={styles.quiet}>
                Solve an exercise and the course appears here.{" "}
                <a href="/">Browse courses</a>
              </p>
            }
          >
            <ProgressGrid items={started()} />
          </Show>
        </section>
        <section class={styles.section}>
          <h2>Library</h2>
          <p class={styles.quiet}>
            Your bookmarks and notes. <a href="/library">Open library</a>
          </p>
        </section>
        <section class={styles.section}>
          <h2>Certificates</h2>
          <Show
            when={props.profile.credentials.length > 0}
            fallback={
              <p class={styles.quiet}>
                Finish every exercise in a course to earn its certificate.
              </p>
            }
          >
            <ul class={styles.wallet}>
              <For each={props.profile.credentials}>
                {(credential) => (
                  <li>
                    <a
                      class={styles.badge}
                      href={certificateHref(credential.course)}
                    >
                      <span class={styles.badgeArt}>
                        <Show when={cardOf(credential.course)}>
                          {(card) => (
                            <CourseArt card={card()} class={styles.badgeImg} />
                          )}
                        </Show>
                      </span>
                      <span class={styles.badgeTitle}>{credential.title}</span>
                      <span class={styles.badgeMeta}>
                        Issued {issuedOn(credential)}
                      </span>
                      <span class={styles.badgeMeta}>
                        {plural(credential.exercises, "exercise")}
                      </span>
                    </a>
                  </li>
                )}
              </For>
            </ul>
          </Show>
        </section>
      </div>
    </>
  );
}
