import { Meta } from "@solidjs/meta";
import { type RouteDefinition, type RouteProps } from "@solidjs/router";
import { For, Loading, Show, createMemo } from "solid-js";
import { Command } from "../../components/Copy";
import { issuedOn } from "../../components/CertificateSheet";
import { CheckIcon } from "../../components/Icons";
import { NotFound } from "../../components/Missing";
import { PrivateHead } from "../../components/PageHead";
import { SiteHeader } from "../../components/SiteHeader";
import { getVerification, verificationUrl } from "../../lib/certificate";
import { courseHref } from "../../lib/course";
import styles from "./credential.module.css";

export const route = {
  preload: async ({ params }) =>
    void (await import("../../lib/certificate")).getVerification(params.id!),
} satisfies RouteDefinition;

export default function CredentialRoute(props: RouteProps<"/credentials/:id">) {
  const found = createMemo(() => getVerification(props.params.id!));
  return (
    <Loading>
      <Show when={found()} fallback={<NotFound />}>
        {(verified) => {
          const credential = () => verified().credential;
          const revoked = () => credential().revokedAt !== null;
          return (
            <>
              <PrivateHead
                title={`${credential().title} · ${credential().name}`}
              />
              <Meta
                name="description"
                content={`${credential().name} completed ${credential().title} on rising.sh / Learn.`}
              />
              <SiteHeader />
              <main id="main" class={["page", styles.page]}>
                <article class={styles.card}>
                  <p
                    class={styles.status}
                    data-revoked={revoked() || undefined}
                  >
                    <Show when={!revoked()}>
                      <CheckIcon size={16} />
                    </Show>
                    {revoked() ? "Revoked" : "Verified"}
                  </p>
                  <h1>{credential().title}</h1>
                  <dl class={styles.facts}>
                    <dt>Earned by</dt>
                    <dd>{credential().name}</dd>
                    <dt>Issued by</dt>
                    <dd>rising.sh / Learn</dd>
                    <dt>Issued on</dt>
                    <dd>{issuedOn(credential())}</dd>
                    <dt>Level</dt>
                    <dd class={styles.level}>{credential().level}</dd>
                    <dt>Credential ID</dt>
                    <dd class={styles.id}>{credential().id}</dd>
                  </dl>
                  <section>
                    <h2>Criteria</h2>
                    <p>
                      Completed all {credential().lessons} lessons and{" "}
                      {credential().exercises} exercises, each checked by tests
                      that run on the learner's machine.
                    </p>
                  </section>
                  <Show when={verified().skills.length > 0}>
                    <section>
                      <h2>Skills</h2>
                      <ul class={styles.skills}>
                        <For each={verified().skills}>
                          {(skill) => <li>{skill}</li>}
                        </For>
                      </ul>
                    </section>
                  </Show>
                  <Command address lines={[verificationUrl(credential().id)]} />
                  <a
                    class="button primary"
                    href={courseHref(credential().course)}
                  >
                    View the course
                  </a>
                </article>
              </main>
            </>
          );
        }}
      </Show>
    </Loading>
  );
}
