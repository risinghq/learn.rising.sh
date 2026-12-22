import { Show, children, createSignal, onSettled } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Place } from "@learn/course/home";
import type { Here } from "../lib/course";
import { useCourse } from "../lib/course-context";
import { samePlace } from "../lib/saved";
import { useSeen } from "../lib/seen";
import { useShelf } from "../lib/shelf";
import { Contents } from "./Contents";
import { NotesDrawer } from "./NotesDrawer";
import { Notice } from "./Notice";
import { Pager } from "./Pager";
import { ReportLink } from "./ReportLink";
import { SiteHeader } from "./SiteHeader";
import styles from "./Shell.module.css";

/** A page of a course: the unit's lessons, the page on its sheet, and an optional right rail. */
export function Shell(props: {
  here: Here;
  rail?: JSX.Element;
  children: JSX.Element;
}) {
  const course = useCourse();
  const shelf = useShelf(() => course.outline);
  const seen = useSeen(
    () => course.outline,
    () => props.here.lesson.id,
  );
  const rail = children(() => props.rail);
  const place = (): Place => ({
    lesson: props.here.lesson.id,
    exercise: props.here.exercise,
  });
  const marked = () =>
    shelf.bookmarks().some((item) => samePlace(item, place()));
  const [notesOpen, setNotesOpen] = createSignal(false);
  const close = (event: KeyboardEvent) => {
    if (event.key === "Escape") setNotesOpen(false);
  };
  onSettled(() => {
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  });
  return (
    <div class={styles.desk}>
      <div class={styles.top}>
        <SiteHeader
          wide
          mark={{
            on: marked(),
            open: notesOpen(),
            toggle: () => setNotesOpen(!notesOpen()),
          }}
        />
      </div>
      <NotesDrawer
        open={notesOpen()}
        onClose={() => setNotesOpen(false)}
        notes={shelf
          .notes()
          .filter((note) => note.lesson === props.here.lesson.id)}
        bookmark={{
          on: marked(),
          page: props.here.exercise ? "exercise" : "lesson",
          toggle: () => shelf.toggleBookmark(place()),
        }}
      />
      <div class={["page wide", styles.reading]}>
        <Contents
          here={props.here}
          bookmarks={shelf.bookmarks()}
          added={seen.additions()}
        />
        <main class={styles.main}>
          <div class={styles.sheet}>
            <Show when={seen.additions().length > 0}>
              <Notice added={seen.additions()} onDismiss={seen.dismiss} />
            </Show>
            {props.children}
          </div>
          <Pager here={props.here} />
          <ReportLink here={props.here} />
        </main>
        <div class={styles.rail}>{rail()}</div>
      </div>
    </div>
  );
}
