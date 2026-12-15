# URL shortener: sharding

## The shard key

> The key, and why it spreads data and requests evenly.

## Placement

> How a record maps to a shard, and how a request finds it.

## Nodes

> The node count from storage and from traffic, and which one decides.

## Growth and hot keys

> What happens when you add a node, and what happens to one very popular link.

## Check

- [ ] My shard key is the code, and I said why it spreads writes and reads
      evenly.
- [ ] A request names the key, so it goes to one shard.
- [ ] I counted the three copies in the storage, 9 TB.
- [ ] I worked out the nodes from storage and from traffic and took the larger.
- [ ] Adding a node moves about 1/N of the data, not nearly all of it.
- [ ] I said how one very popular link is served without overloading its shard.
