import type { JSX } from "@solidjs/web";

/** A progress bar. Recolour it through --track and --track-fill; see controls.css. */
export function Track(props: { percent: number; class?: string }): JSX.Element {
  return (
    <div class={["track", props.class]} aria-hidden="true">
      <span style={{ "--p": `${props.percent}%` }} />
    </div>
  );
}
