// The app `rising read` serves on the learner's machine (`vite build --mode reader`). It renders
// in the browser once the course arrives from the local server, with progress streamed beside it.
import "../styles/index.css";
import { createRouter } from "@solidjs/router";
import { render } from "@solidjs/web";
import { Errored } from "solid-js";
import { CourseHome } from "../CourseHome";
import type { Course } from "../course";
import { ExercisePage } from "../ExercisePage";
import { LessonPage } from "../LessonPage";
import { Missing } from "../Missing";
import { LocalReader } from "../reader";
import { applyTheme } from "../theme";
import { words } from "../words";

const Router = createRouter({
  routes: [
    { path: "/", component: CourseHome },
    { path: "/:lesson", component: LessonPage },
    { path: "/:lesson/:exercise", component: ExercisePage },
    { path: "*404", component: Missing },
  ],
});

applyTheme();

const root = document.getElementById("app")!;

fetch("/api/course")
  .then((response) => {
    if (!response.ok)
      throw new Error(`/api/course answered ${response.status}`);
    return response.json() as Promise<Course>;
  })
  .then(
    (course) => {
      document.documentElement.lang = course.lang;
      document.title = course.title;
      render(
        () => (
          <Errored fallback={<p class="failed">{words[course.lang].failed}</p>}>
            <LocalReader course={course} base="">
              <Router />
            </LocalReader>
          </Errored>
        ),
        root,
      );
    },
    (error: unknown) => {
      console.error(error);
      // No course, so no course language: follow the browser's.
      const lang = navigator.language.startsWith("es") ? "es" : "en";
      root.textContent = words[lang].failed;
    },
  );
