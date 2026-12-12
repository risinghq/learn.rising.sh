// The part of the auth setup that decides the database schema. src/server/auth.ts builds the
// Worker's instance from it, and scripts/auth-migration.ts writes the SQL that schema needs.
import { bearer, deviceAuthorization } from "better-auth/plugins";

/** The one client allowed to start a device login: the rising terminal app. */
export const CLI_CLIENT_ID = "rising-cli";

export const plugins = [
  // RFC 8628: the terminal shows a code, the learner approves it at /device, and the terminal's
  // poll receives a session token.
  deviceAuthorization({
    verificationUri: "/device",
    validateClient: (id) => id === CLI_CLIENT_ID,
  }),
  // The terminal sends that token as `Authorization: Bearer`.
  bearer(),
];
