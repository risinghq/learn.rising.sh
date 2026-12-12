import { createRouter } from "@solidjs/router";
import { CourseHome } from "./CourseHome";
import { ExercisePage } from "./ExercisePage";
import { LessonPage } from "./LessonPage";
import { Missing } from "./Missing";

/** The course's screens under `base`: "" locally, "/<slug>" on the public site. */
export function courseRouter(base: string) {
  return createRouter({
    base,
    routes: [
      { path: "/", component: CourseHome },
      { path: "/:lesson", component: LessonPage },
      { path: "/:lesson/:exercise", component: ExercisePage },
      { path: "*404", component: Missing },
    ],
  });
}
