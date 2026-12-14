import { LANGUAGES, type Language } from "@learn/course/languages";
import styles from "./LanguageTag.module.css";

export function LanguageTag(props: { language: Language }) {
  return <span class={styles.tag}>{LANGUAGES[props.language].label}</span>;
}
