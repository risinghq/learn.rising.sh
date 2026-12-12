// How a learner gets the tool. The catalog shows the command; the read-only copy links to it.
// The site serves every build under one file name, and uv refetches it only with --reinstall, so
// the same command installs and updates.

export const INSTALL_COMMAND =
  "uv tool install --reinstall --python 3.15 https://learn.rising.sh/dl/rising-0.0.0-py3-none-any.whl";

export const INSTALL_URL = "/#install";
