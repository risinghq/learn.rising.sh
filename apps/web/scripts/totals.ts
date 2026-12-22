/**
 * Prints how far learners get on the live site: totals per course, or per step of the course named.
 * It counts what the site and Cloudflare already keep, and shows no person.
 */
import { join } from "node:path";
import { PACK_ARCHIVE } from "@learn/course/layout";
import { Syllabus } from "@learn/course/syllabus";
import { readKey } from "../src/lib/course";
import { d1, requests } from "./cloudflare";
import { OURS } from "./live-learners";

const WEEK = 7 * 24 * 3_600_000;
const REAL = `"userId" not in (select id from "user" where ${OURS})`;

/** Course packs `rising` downloaded since `from`, by course. */
async function packs(from: Date): Promise<Map<string, number>> {
  const served = await requests(
    from,
    `clientRequestPath like '%/${PACK_ARCHIVE}' and userAgent like 'rising/%'`,
  );
  const found = new Map<string, number>();
  for (const { path, count } of served) {
    const course = path.match(/\/courses\/([^/]+)\//)?.[1];
    if (course) found.set(course, (found.get(course) ?? 0) + count);
  }
  return found;
}

/** Binaries `install.sh` downloaded since `from`. The deploy check fetches one under its own name. */
async function installs(from: Date): Promise<number> {
  const served = await requests(
    from,
    `clientRequestPath like '/dl/rising-%' and userAgent like 'curl/%'`,
  );
  return served.reduce((sum, { count }) => sum + count, 0);
}

async function perCourse(): Promise<void> {
  const from = new Date(Date.now() - WEEK);
  const [[progress = [], credentials = []], downloads, installed] =
    await Promise.all([
      d1([
        {
          sql: `select course, count(distinct "userId") as learners,
                  count(distinct case when "solvedAt" >= ?1 then "userId" end) as active,
                  count(*) as steps
                from progress where ${REAL} group by course`,
          params: [from.toISOString()],
        },
        {
          sql: `select course, count(*) as certificates from credential
                where "revokedAt" is null and ${REAL} group by course`,
        },
      ]),
      packs(from),
      installs(from),
    ]);
  const courses = new Set([
    ...[...progress, ...credentials].map((row) => String(row.course)),
    ...downloads.keys(),
  ]);
  console.table(
    Object.fromEntries(
      [...courses].toSorted().map((course) => {
        const done = progress.find((row) => row.course === course);
        const issued = credentials.find((row) => row.course === course);
        return [
          course,
          {
            learners: done?.learners ?? 0,
            "active in 7 days": done?.active ?? 0,
            "steps finished": done?.steps ?? 0,
            certificates: issued?.certificates ?? 0,
            "downloads in 7 days": downloads.get(course) ?? 0,
          },
        ];
      }),
    ),
  );
  console.log(`rising was installed or updated ${installed} times in 7 days.`);
  console.log("Learners are the signed-in ones. Downloads count everyone.");
}

/** Where learners stop: how many finished each step, in the order of the course. */
async function perStep(slug: string): Promise<void> {
  const course = new Syllabus(
    join(import.meta.dirname, "../../../courses", slug),
  );
  const [rows = []] = await d1([
    {
      sql: `select exercise, count(*) as learners from progress
            where course = ?1 and ${REAL} group by exercise`,
      params: [slug],
    },
  ]);
  const learners = new Map(rows.map((row) => [row.exercise, row.learners]));
  console.table(
    course.lessons.flatMap((lesson) => {
      const exercises = course.exercisesOf(lesson);
      const steps = exercises.length > 0 ? exercises : [readKey(lesson)];
      return steps.map((step) => ({
        lesson,
        step,
        learners: learners.get(step) ?? 0,
      }));
    }),
  );
}

const slug = process.argv[2];
await (slug ? perStep(slug) : perCourse());
