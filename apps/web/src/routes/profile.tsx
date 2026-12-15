import { Title } from "@solidjs/meta";
import type { RouteDefinition } from "@solidjs/router";
import { For, Show, createMemo } from "solid-js";
import { Avatar, SiteHeader } from "../components/SiteHeader";
import { CourseArt, ProgressGrid, startedOf } from "../components/Catalog";
import { issuedOn } from "../components/CertificateSheet";
import { PROVIDER_NAMES, signOut } from "../lib/account";
import { certificateHref } from "../lib/certificate";
import { getCards } from "../lib/courses";
import { getProfile, type Profile } from "../lib/profile";
import { getStandings } from "../lib/progress";
import styles from "./profile.module.css";

export const route = {
  preload: () => {
    void getProfile();
    void getCards();
    void getStandings();
  },
} satisfies RouteDefinition;

const MONTH = new Intl.DateTimeFormat("en", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function since(profile: Profile): string | null {
  const first = profile.activity.since;
  return first ? `Learning since ${MONTH.format(new Date(first))}` : null;
}

function plural(n: number, noun: string): string {
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}

export default function ProfilePage() {
  const profile = createMemo(() => getProfile());
  return (
    <>
      <Title>Profile · rising.sh / Learn</Title>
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
  const finished = () =>
    started().filter((item) => item.standing.percent === 100).length;
  const meta = () =>
    [
      props.profile.provider
        ? `Signed in with ${PROVIDER_NAMES[props.profile.provider]}`
        : null,
      since(props.profile),
    ]
      .filter(Boolean)
      .join(" · ");
  return (
    <>
      <header class={styles.head}>
        <Avatar learner={props.profile} size={72} />
        <div class={styles.who}>
          <h1>{props.profile.name}</h1>
          <p>{meta()}</p>
        </div>
        <button type="button" class="button" onClick={signOut}>
          Sign out
        </button>
      </header>
      <dl class={styles.stats}>
        <div>
          <dt>Exercises solved</dt>
          <dd>{props.profile.activity.exercises}</dd>
        </div>
        <div>
          <dt>Courses finished</dt>
          <dd>{finished()}</dd>
        </div>
        <div>
          <dt>Days active</dt>
          <dd>{props.profile.activity.days}</dd>
        </div>
      </dl>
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
      <section class={styles.section}>
        <h2>Courses in progress</h2>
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
    </>
  );
}
