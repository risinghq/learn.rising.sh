import { fileUrl } from "@learn/course/layout";
import styles from "./IntroVideo.module.css";

/** The picture holds no captions, so the track starts on. */
export function IntroVideo(props: {
  slug: string;
  title: string;
  folder: string;
}) {
  const file = (name: string) => fileUrl(props.slug, props.folder, name);
  return (
    <video
      class={styles.video}
      controls
      playsinline
      preload="none"
      width="1920"
      height="1080"
      poster={file("intro.webp")}
      aria-label={`Introduction to the ${props.title} course`}
    >
      <source src={file("intro.mp4")} type="video/mp4" />
      <track
        kind="captions"
        src={file("intro.vtt")}
        srclang="en"
        label="English"
        default
      />
    </video>
  );
}
