import { reportHref } from "@learn/course/report";
import { ORIGIN } from "@learn/course/site";
import { lessonHref, type LessonRef } from "../lib/course";
import { useCourse } from "../lib/course-context";
import styles from "./ReportLink.module.css";

export function ReportLink(props: { lesson: LessonRef }) {
  const course = useCourse();
  const href = () => {
    const { slug, revision, title } = course.outline;
    return reportHref({
      subject: `${title}: ${props.lesson.title}`,
      page: ORIGIN + lessonHref(slug, props.lesson.id),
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
