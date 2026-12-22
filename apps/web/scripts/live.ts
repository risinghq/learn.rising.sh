/**
 * Runs the browser tests against the live site, signed in as learners made for this run and
 * deleted after it, also when a test fails or Ctrl-C stops it.
 */
import { ORIGIN } from "@learn/course/site";
import { browserTests } from "./browser-tests";
import { LiveLearners } from "./live-learners";

// A terminal sends Ctrl-C to the tests as well. They stop, and this process goes on to clean up.
process.on("SIGINT", () => {});

const learners = new LiveLearners(["fx-new", "fx-half"]);
let code = 1;
try {
  code = await browserTests({
    E2E_URL: ORIGIN,
    E2E_LEARNERS: await learners.create(),
  });
} finally {
  await learners.remove();
  console.log("The test learners are deleted.");
}
process.exit(code);
