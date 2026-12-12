// The app `rising read` serves on the learner's machine. Nothing is prerendered: it renders once
// the course arrives from the local server.
import "../styles/index.css";
import { render } from "@solidjs/web";
import { app } from "../App";
import type { Course } from "../course";
import { applyTheme } from "../theme";
import { words } from "../words";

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
      render(app({ course, base: "", local: true }), root);
    },
    (error: unknown) => {
      console.error(error);
      // No course, so no course language: follow the browser's.
      const lang = navigator.language.startsWith("es") ? "es" : "en";
      root.textContent = words[lang].failed;
    },
  );
