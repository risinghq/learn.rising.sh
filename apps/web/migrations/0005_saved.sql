-- A learner's bookmarks, notes and written answers. The key is course/kind/id. A null value is a
-- deletion, kept so the learner's other devices drop their copy. "rev" counts a learner's writes,
-- so a device asks only for what is newer than the last one it saw.
create table "saved" (
  "userId" text not null references "user" ("id") on delete cascade,
  "key" text not null,
  "value" text,
  "changedAt" integer not null,
  "rev" integer not null,
  primary key ("userId", "key")
);

create index "saved_rev" on "saved" ("userId", "rev");
