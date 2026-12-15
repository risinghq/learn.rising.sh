-- One credential per learner and course, issued the first time the learner has finished it. It
-- keeps what it certified (title, level, counts, revision) so a course that grows later does not
-- take it back. "id" is the unguessable part of the public verification address; "shared" turns
-- that page off without deleting the credential; "revokedAt" marks one the issuer withdrew.
create table "credential" (
  "id" text not null primary key,
  "userId" text not null references "user" ("id") on delete cascade,
  "course" text not null,
  "name" text not null,
  "title" text not null,
  "level" text not null,
  "lessons" integer not null,
  "exercises" integer not null,
  "revision" text not null,
  "issuedAt" text not null,
  "shared" integer not null default 1 check ("shared" in (0, 1)),
  "revokedAt" text,
  unique ("userId", "course")
);
