import { ORIGIN } from "@learn/course/site";
import { Link, Meta, Title } from "@solidjs/meta";
import { Show } from "solid-js";

const SITE = "rising.sh / Learn";

/** The head of a page a search engine may index. `trail` runs from the page up to its course. */
export function PageHead(props: {
  trail: string[];
  path: string;
  description?: string;
}) {
  const title = () => [...props.trail, SITE].join(" · ").replaceAll("`", "");
  return (
    <>
      <Title>{title()}</Title>
      <Link rel="canonical" href={ORIGIN + props.path} />
      <Show when={props.description}>
        {(text) => <Meta name="description" content={text()} />}
      </Show>
    </>
  );
}

/** The head of a page that belongs to one person or one sign-in. */
export function PrivateHead(props: { title: string }) {
  return (
    <>
      <Title>{`${props.title} · ${SITE}`}</Title>
      <Meta name="robots" content="noindex" />
    </>
  );
}
