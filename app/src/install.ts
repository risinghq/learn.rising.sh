// How a learner gets the tool. The catalog shows the command; the read-only copy links to it.
// The script always fetches the build the site serves now, so the same command installs and
// updates (public/install.sh).

export const INSTALL_COMMAND =
  "curl -fsSL https://learn.rising.sh/install.sh | sh";

export const INSTALL_URL = "/#install";
