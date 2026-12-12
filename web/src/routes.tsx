import { createRouter } from "@solidjs/router";
import { CourseHome } from "./CourseHome";
import { Missing, StepPage } from "./StepPage";

/** The course's screens under `base`: "" locally, "/<slug>" on the public site. */
export function courseRouter(base: string) {
  return createRouter({
    base,
    routes: [
      { path: "/", component: CourseHome },
      { path: "/:lesson/:n", component: StepPage },
      { path: "*404", component: Missing },
    ],
  });
}
