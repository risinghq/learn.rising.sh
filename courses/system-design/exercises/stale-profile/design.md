# Stale profile

## Why the old profile

> Say why a reload can show the profile from before the save, and why it happens
> most at night.

## Where reads go

> Decide which reads go to the primary and which to the replicas. Show the load
> on each server.

## When the primary stops

> Say what a failover during the backup does to recent saves, and what you
> change.

## Check

- [ ] The reload read a replica that had not applied the save yet, and the 20 s
      lag during the backup makes that likely at night.
- [ ] Sending every read to the primary is 8,300 queries a second, above the
      5,000 one server answers.
- [ ] A user's reads go to the primary for longer than the worst lag after their
      own save, or to a replica only once it has applied the save.
- [ ] Those reads add 300 × 5 = 1,500 a second, so the primary takes about 1,800
      and each replica about 3,250, all under 3,500.
- [ ] A failover onto a replica 20 s behind loses up to 300 × 20 = 6,000 saves
      that users were told succeeded.
- [ ] I copy synchronously to one replica, or fail over only to a replica that
      has caught up, and I alert on lag in seconds.
