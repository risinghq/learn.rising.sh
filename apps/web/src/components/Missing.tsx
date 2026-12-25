import { Title } from "@solidjs/meta";
import { useLocation } from "@solidjs/router";
import { httpStatus } from "@solidjs/web";
import { courseHref } from "../lib/course";
import { useCourse } from "../lib/course-context";
import { SiteHeader } from "./SiteHeader";
import styles from "./Missing.module.css";

type Back = { href: string; label: string };

const COURSES: Back = { href: "/", label: "Back to courses" };

export function NotFound(props: { back?: Back }) {
  return (
    <>
      <Title>Page not found · rising.sh / Learn</Title>
      <SiteHeader />
      <main id="main" class={["page", styles.missing]}>
        <MissingText back={props.back ?? COURSES} />
      </main>
    </>
  );
}

export function Missing() {
  const course = useCourse();
  return (
    <NotFound
      back={{
        href: courseHref(course.outline.slug),
        label: `Back to ${course.outline.title}`,
      }}
    />
  );
}

export function MissingText(props: { back: Back }) {
  httpStatus(404);
  const location = useLocation();
  return (
    <div class={styles.text}>
      <h1>Page not found</h1>
      <p>
        There is nothing at <code class="inline-code">{location.pathname}</code>
        . The link may have a typo, or the page moved.
      </p>
      <a class="button" href={props.back.href}>
        {props.back.label}
      </a>
    </div>
  );
}
