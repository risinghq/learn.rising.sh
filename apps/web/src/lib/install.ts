import { ORIGIN } from "@learn/course/site";

/** The script fetches the build the site serves now, so the same command updates. */
export const INSTALL_COMMAND = `curl -fsSL ${ORIGIN}/install.sh | sh`;

export const INSTALL_URL = "/#install";
