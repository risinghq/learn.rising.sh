import { Title } from "@solidjs/meta";
import { type RouteDefinition, type RouteProps } from "@solidjs/router";
import { Loading, Match, Switch, createMemo } from "solid-js";
import { ArrowIcon, BrandMark } from "../../components/Icons";
import { SiteHeader } from "../../components/SiteHeader";
import { Track } from "../../components/Track";
import { getCertificate } from "../../lib/certificate";
import { courseHref, lessonHref } from "../../lib/course";
import { useCourse } from "../../lib/course-context";
import styles from "./certificate.module.css";

export const route = {
  preload: ({ params }) => void getCertificate(params.course!),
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
      <Title>{`Certificate · ${course.outline.title} · rising.sh / Learn`}</Title>
      <SiteHeader />
      <main class={["page", styles.page]}>
        <Loading>
          <Switch>
            <Match when={earned()}>
              {(found) => (
                <>
                  <div class={styles.sheet}>
                    <BrandMark />
                    <p class={styles.lead}>This certifies that</p>
                    <h1>{found().name}</h1>
                    <p class={styles.lead}>
                      has completed every lesson and exercise of
                    </p>
                    <h2>{course.outline.title}</h2>
                    <p class={styles.date}>{found().finished}</p>
                    <p class={styles.issuer}>rising.sh / Learn</p>
                  </div>
                  <div class={styles.actions}>
                    <button
                      type="button"
                      class="button primary"
                      onClick={() => window.print()}
                    >
                      Print or save as PDF
                    </button>
                    <a class="button" href={courseHref(course.outline.slug)}>
                      Back to the course
                    </a>
                  </div>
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
