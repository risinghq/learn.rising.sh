import { lessonPage, questions } from "./page";
import { summary } from "./summary";
import type { Course, Lesson, LessonRef, Outline } from "./types";

export function lessonRef(item: Lesson): LessonRef {
  const { opening, sections } = lessonPage(item);
  return {
    id: item.id,
    title: item.title,
    summary: summary(item.steps),
    tasks: [...opening, ...sections.flatMap((section) => section.tasks)],
    sections: sections.map((section) => section.id),
    questions: questions(item),
  };
}

export function outline(course: Course): Outline {
  return {
    slug: course.slug,
    revision: course.revision,
    title: course.title,
    language: course.language,
    level: course.level,
    minutes: course.minutes,
    tagline: course.tagline,
    summary: course.summary,
    art: course.art,
    video: course.video,
    authors: course.authors,
    units: course.units,
    lessons: course.lessons.map(lessonRef),
  };
}
