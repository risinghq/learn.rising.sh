import { fileUrl } from "@learn/course/layout";
import "@risinghq/ui/theme/tokens.css";
import { VideoPlayer } from "@risinghq/ui/solid/video-player";
import { createEffect, createSignal, Show } from "solid-js";
import { CloseIcon, PlayIcon } from "./Icons";
import styles from "./IntroVideo.module.css";

/** Every intro runs about a minute; the player shows the exact length once it loads. */
const SECONDS = 60;

/** A button in the hero and the course's video in a dialog behind it. */
export function IntroVideo(props: {
  slug: string;
  title: string;
  folder: string;
}) {
  const file = (name: string) => fileUrl(props.slug, props.folder, name);
  const [open, setOpen] = createSignal(false);
  const [dialog, setDialog] = createSignal<HTMLDialogElement>();
  createEffect(
    () => ({ open: open(), node: dialog() }),
    ({ open: wanted, node }) => {
      if (!node) return;
      if (wanted && !node.open) node.showModal();
      if (!wanted && node.open) node.close();
    },
  );
  return (
    <>
      <button
        type="button"
        class={styles.trigger}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <PlayIcon />
        Watch the intro
        <span class={styles.length}>1 min</span>
      </button>
      <dialog
        ref={setDialog}
        class={styles.dialog}
        aria-label={`Introduction to ${props.title}`}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setOpen(false);
        }}
      >
        {/* Closing unmounts the player, which stops the sound. */}
        <Show when={open()}>
          {/* First in the document, so the dialog opens with the focus on it. */}
          <VideoPlayer
            class={styles.player}
            src={file("intro.mp4")}
            poster={file("intro.webp")}
            captions={file("intro.vtt")}
            title={`the ${props.title} intro`}
            seconds={SECONDS}
            autoplay
          />
          <div class={styles.head}>
            <p>{props.title}: the intro</p>
            <button
              type="button"
              class={["icon-button", styles.close]}
              aria-label="Close the video"
              onClick={() => setOpen(false)}
            >
              <CloseIcon />
            </button>
          </div>
        </Show>
      </dialog>
    </>
  );
}
