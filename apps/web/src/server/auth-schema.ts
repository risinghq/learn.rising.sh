import { CLI_CLIENT_ID } from "@learn/course/layout";
import { bearer, deviceAuthorization } from "better-auth/plugins";

/** scripts/auth-migration.ts writes the database schema from these plugins. */
export const plugins = [
  deviceAuthorization({
    verificationUri: "/device",
    validateClient: (id) => id === CLI_CLIENT_ID,
  }),
  bearer(),
];
