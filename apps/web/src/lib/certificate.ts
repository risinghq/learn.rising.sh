import { query, revalidate } from "@solidjs/router";
import { getRequestEvent } from "@solidjs/web";
import { ORIGIN } from "@learn/course/site";
import { sessionOf } from "../server/session";
import {
  credentialOf,
  issueCredential,
  renameCredential,
  sharedCredential,
  shareCredential,
  type Credential,
} from "../server/credentials";
import { liveOutline } from "../server/courses";
import { solvedIn } from "../server/progress";
import { tally } from "./progress";

export type { Credential };

export type Certificate =
  | { state: "signed-out" }
  | { state: "incomplete"; done: number; total: number }
  | { state: "earned"; credential: Credential };

/** What a visitor sees of a credential someone shared. */
export type Verification = {
  credential: Credential;
  /** The unit titles of the course as it is now. */
  skills: string[];
};

const NAME_LIMIT = 80;

/**
 * The learner's credential for the course. It is issued the first time every step is done and
 * kept after that, so a course that grows later does not take it back.
 */
export const getCertificate = query(
  async (slug: string): Promise<Certificate | null> => {
    "use server";
    const headers = getRequestEvent()?.request.headers ?? new Headers();
    const [session, course] = await Promise.all([
      sessionOf(headers),
      liveOutline(slug),
    ]);
    if (!course) return null;
    if (!session) return { state: "signed-out" };
    const kept = await credentialOf(session.user.id, slug);
    if (kept) return { state: "earned", credential: kept };
    const rows = await solvedIn(session.user.id, slug);
    const { done, total, exercises } = tally(
      course,
      new Set(rows.map((r) => r.exercise)),
    );
    if (total === 0 || done < total)
      return { state: "incomplete", done, total };
    const last = rows.reduce((a, r) => (r.solvedAt > a ? r.solvedAt : a), "");
    const credential = await issueCredential(session.user.id, {
      course: slug,
      name: publicName(session.user),
      title: course.title,
      level: course.level,
      lessons: course.lessons.length,
      exercises,
      revision: course.revision,
      issuedAt: last,
    });
    return { state: "earned", credential };
  },
  "certificate",
);

/** A credential is shared from the start, so a learner with no name gets the part of the
 * address before the @, never the whole address. */
function publicName(user: { name: string; email: string }): string {
  return user.name.trim() || user.email.split("@")[0]!;
}

/** Null when the address matches no credential, or its owner stopped sharing it. */
export const getVerification = query(
  async (id: string): Promise<Verification | null> => {
    "use server";
    const credential = await sharedCredential(id);
    if (!credential) return null;
    const course = await liveOutline(credential.course);
    return {
      credential,
      skills: course?.units.map((unit) => unit.title) ?? [],
    };
  },
  "verification",
);

/** Runs `apply` for the signed-in learner; nothing happens when nobody is. */
async function change(apply: (userId: string) => Promise<void>): Promise<void> {
  const headers = getRequestEvent()?.request.headers ?? new Headers();
  const session = await sessionOf(headers);
  if (session) await apply(session.user.id);
}

/** An empty name changes nothing. */
export async function rename(slug: string, name: string): Promise<void> {
  const clean = name.trim().replace(/\s+/g, " ").slice(0, NAME_LIMIT);
  if (clean) await setName(slug, clean);
  await revalidate(getCertificate.keyFor(slug), true);
}

async function setName(slug: string, name: string): Promise<void> {
  "use server";
  await change((userId) => renameCredential(userId, slug, name));
}

export async function share(slug: string, shared: boolean): Promise<void> {
  await setShared(slug, shared);
  await revalidate(getCertificate.keyFor(slug), true);
}

async function setShared(slug: string, shared: boolean): Promise<void> {
  "use server";
  await change((userId) => shareCredential(userId, slug, shared));
}

export function certificateHref(slug: string): string {
  return `/${slug}/certificate`;
}

export function verificationHref(id: string): string {
  return `/credentials/${id}`;
}

export function verificationUrl(id: string): string {
  return `${ORIGIN}${verificationHref(id)}`;
}

/** LinkedIn's "Add to profile" form, filled from the credential. */
export function linkedinHref(credential: Credential): string {
  const issued = new Date(credential.issuedAt);
  const params = new URLSearchParams({
    startTask: "CERTIFICATION_NAME",
    name: `${credential.title} (rising.sh / Learn)`,
    organizationName: "rising.sh / Learn",
    issueYear: String(issued.getUTCFullYear()),
    issueMonth: String(issued.getUTCMonth() + 1),
    certId: credential.id,
    certUrl: verificationUrl(credential.id),
  });
  return `https://www.linkedin.com/profile/add?${params}`;
}
