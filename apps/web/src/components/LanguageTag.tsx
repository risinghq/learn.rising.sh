import { LANGUAGES, type Language } from "@learn/course/languages";
import styles from "./LanguageTag.module.css";

export function LanguageTag(props: {
  language: Language;
  tone?: "page" | "hero";
}) {
  return (
    <span class={[styles.tag, { [styles.hero]: props.tone === "hero" }]}>
      {LANGUAGES[props.language].label}
    </span>
  );
}
