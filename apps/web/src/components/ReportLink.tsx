import { reportHref } from "@learn/course/report";
import { ORIGIN } from "@learn/course/site";
import { exerciseHref, lessonHref, type Here } from "../lib/course";
import { useCourse } from "../lib/course-context";
import styles from "./ReportLink.module.css";

export function ReportLink(props: { here: Here }) {
  const course = useCourse();
  const href = () => {
    const { slug, revision, title } = course.outline;
    const { lesson, exercise } = props.here;
    return reportHref({
      subject: exercise ? `${slug}/${exercise}` : `${title}: ${lesson.title}`,
      page:
        ORIGIN +
        (exercise
          ? exerciseHref(slug, lesson.id, exercise)
          : lessonHref(slug, lesson.id)),
      revision,
    });
  };
  return (
    <p class={styles.report}>
      Is something here wrong or unclear?{" "}
      <a href={href()} target="_blank" rel="noreferrer">
        Report a problem
      </a>
    </p>
  );
}
