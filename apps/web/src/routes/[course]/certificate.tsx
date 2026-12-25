import { type RouteDefinition, type RouteProps } from "@solidjs/router";
import { Loading, Match, Show, Switch, createMemo } from "solid-js";
import { CertificateSheet } from "../../components/CertificateSheet";
import { Command } from "../../components/Copy";
import { ArrowIcon } from "../../components/Icons";
import { PrivateHead } from "../../components/PageHead";
import { SiteHeader } from "../../components/SiteHeader";
import { Track } from "../../components/Track";
import {
  getCertificate,
  linkedinHref,
  rename,
  share,
  verificationUrl,
} from "../../lib/certificate";
import { courseHref, lessonHref } from "../../lib/course";
import { useCourse } from "../../lib/course-context";
import styles from "./certificate.module.css";

export const route = {
  preload: async ({ params }) =>
    void (await import("../../lib/certificate")).getCertificate(params.course!),
} satisfies RouteDefinition;

export default function CertificateRoute(
  props: RouteProps<"/:course/certificate">,
) {
  const course = useCourse();
  const certificate = createMemo(() => getCertificate(props.params.course!));
  const earned = createMemo(() => {
    const found = certificate();
    return found?.state === "earned" ? found : undefined;
  });
  const behind = createMemo(() => {
    const found = certificate();
    return found?.state === "incomplete" ? found : undefined;
  });
  const signIn = () =>
    `/signin?return=${encodeURIComponent(`/${course.outline.slug}/certificate`)}`;
  return (
    <>
      <PrivateHead title={`Certificate · ${course.outline.title}`} />
      <SiteHeader />
      <main id="main" class={["page", styles.page]}>
        <Loading>
          <Switch>
            <Match when={earned()}>
              {(found) => (
                <>
                  <CertificateSheet credential={found().credential} />
                  <div class={styles.actions}>
                    <button
                      type="button"
                      class="button primary"
                      onClick={() => window.print()}
                    >
                      Print or save as PDF
                    </button>
                    <a
                      class="button"
                      href={linkedinHref(found().credential)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Add to LinkedIn
                    </a>
                    <a class="button" href={courseHref(course.outline.slug)}>
                      Back to the course
                    </a>
                  </div>
                  <section class={styles.panel} aria-labelledby="share-title">
                    <h2 id="share-title">Share and verify</h2>
                    <Show
                      when={found().credential.revokedAt === null}
                      fallback={
                        <p class={styles.revoked}>
                          This certificate was revoked. Its link shows it as
                          revoked, so it no longer proves anything.
                        </p>
                      }
                    >
                      <label class={styles.check}>
                        <input
                          type="checkbox"
                          checked={found().credential.shared}
                          onChange={(event) =>
                            share(
                              course.outline.slug,
                              event.currentTarget.checked,
                            )
                          }
                        />
                        Anyone with the link can verify this certificate
                      </label>
                      <Show when={found().credential.shared}>
                        <Command
                          address
                          lines={[verificationUrl(found().credential.id)]}
                        />
                      </Show>
                    </Show>
                    <form
                      class={styles.form}
                      onSubmit={(event) => {
                        event.preventDefault();
                        const data = new FormData(event.currentTarget);
                        void rename(
                          course.outline.slug,
                          String(data.get("name") ?? ""),
                        );
                      }}
                    >
                      <label for="credential-name">
                        Name on the certificate
                      </label>
                      <div class={styles.row}>
                        <input
                          id="credential-name"
                          name="name"
                          class={styles.field}
                          maxlength="80"
                          autocomplete="name"
                          value={found().credential.name}
                        />
                        <button type="submit" class="button">
                          Save
                        </button>
                      </div>
                    </form>
                  </section>
                </>
              )}
            </Match>
            <Match when={behind()}>
              {(state) => {
                return (
                  <div class={styles.note}>
                    <h1>Not yet</h1>
                    <p>
                      Finish every lesson and exercise of {course.outline.title}{" "}
                      to earn its certificate.
                    </p>
                    <div class={styles.progress}>
                      <Track
                        class={styles.track}
                        percent={Math.round(
                          (state().done / state().total) * 100,
                        )}
                      />
                      <span>
                        {state().done} of {state().total} done
                      </span>
                    </div>
                    <a
                      class="button primary"
                      href={lessonHref(
                        course.outline.slug,
                        course.outline.lessons[0]?.id ?? "",
                      )}
                    >
                      Keep going
                      <ArrowIcon />
                    </a>
                  </div>
                );
              }}
            </Match>
            <Match when={true}>
              <div class={styles.note}>
                <h1>Certificate</h1>
                <p>
                  Sign in to keep track of your progress. Finish every lesson
                  and exercise of {course.outline.title} to earn its
                  certificate.
                </p>
                <a class="button primary" href={signIn()}>
                  Sign in
                </a>
              </div>
            </Match>
          </Switch>
        </Loading>
      </main>
    </>
  );
}
