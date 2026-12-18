# Stale profile

## Why the old profile

> Say why a reload can show the profile from before the save, and why it happens
> most at night.

The reload reads a replica that has not applied the save. During the backup the
lag reaches 20 s, so most reloads land in the gap.

## Where reads go

> Decide which reads go to the primary and which to the replicas. Show the load
> on each server.

All reads on the primary is 8,300 a second, over 5,000. Reads within 60 s of a
user's own save go to the primary: 1,500 a second, so the primary takes 1,800
and each replica 3,250.

## When the primary stops

> Say what a failover during the backup does to recent saves, and what you
> change.

A replica 20 s behind loses up to 6,000 saves. Copy synchronously to one replica
and promote only it; alert when lag passes 5 s.

## Check

- [x] The reload read a replica that had not applied the save yet, and the 20 s
      lag during the backup makes that likely at night.
- [x] Sending every read to the primary is 8,300 queries a second, above the
      5,000 one server answers.
- [x] A user's reads go to the primary for longer than the worst lag after their
      own save, or to a replica only once it has applied the save.
- [x] Those reads add 300 × 5 = 1,500 a second, so the primary takes about 1,800
      and each replica about 3,250, all under 3,500.
- [x] A failover onto a replica 20 s behind loses up to 300 × 20 = 6,000 saves
      that users were told succeeded.
- [x] I copy synchronously to one replica, or fail over only to a replica that
      has caught up, and I alert on lag in seconds.
