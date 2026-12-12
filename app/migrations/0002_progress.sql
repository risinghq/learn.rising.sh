-- One row per exercise a learner solved, in any course. The first solve stays: a later solve of
-- the same exercise changes nothing. "local" means the learner's own check passed and the
-- terminal reported it; "runner" means the server ran the solution itself.
create table "progress" (
  "userId" text not null references "user" ("id") on delete cascade,
  "course" text not null,
  "exercise" text not null,
  "revision" text not null,
  "source" text not null check ("source" in ('local', 'runner')),
  "solvedAt" text not null,
  primary key ("userId", "course", "exercise")
);
