import { Show, children, createSignal } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { Place } from "@learn/course/home";
import type { LessonRef } from "../lib/course";
import { useCourse } from "../lib/course-context";
import { focusTitle } from "../lib/focus";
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
  lesson: LessonRef;
  rail?: JSX.Element;
  children: JSX.Element;
}) {
  const course = useCourse();
  const shelf = useShelf(() => course.outline);
  const seen = useSeen(
    () => course.outline,
    () => props.lesson.id,
  );
  const rail = children(() => props.rail);
  const place = (): Place => ({ lesson: props.lesson.id });
  const marked = () =>
    shelf.bookmarks().some((item) => samePlace(item, place()));
  const [notesOpen, setNotesOpen] = createSignal(false);
  const dismiss = () => {
    focusTitle();
    seen.dismiss();
  };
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
        notes={shelf.notes().filter((note) => note.lesson === props.lesson.id)}
        bookmark={{
          on: marked(),
          toggle: () => shelf.toggleBookmark(place()),
        }}
      />
      <div class={["page wide", styles.reading]}>
        <Contents
          lesson={props.lesson}
          bookmarks={shelf.bookmarks()}
          added={seen.additions()}
        />
        <main id="main" class={styles.main}>
          <div class={styles.sheet}>
            <Show when={seen.additions().length > 0}>
              <Notice added={seen.additions()} onDismiss={dismiss} />
            </Show>
            {props.children}
          </div>
          <Pager lesson={props.lesson} />
          <ReportLink lesson={props.lesson} />
        </main>
        <div class={styles.rail}>{rail()}</div>
      </div>
    </div>
  );
}
