import { bearer, deviceAuthorization } from "better-auth/plugins";

export const CLI_CLIENT_ID = "rising-cli";

/** scripts/auth-migration.ts writes the database schema from these plugins. */
export const plugins = [
  deviceAuthorization({
    verificationUri: "/device",
    validateClient: (id) => id === CLI_CLIENT_ID,
  }),
  bearer(),
];
