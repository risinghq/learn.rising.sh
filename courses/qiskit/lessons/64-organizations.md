# Organizations and instances

IBM Quantum Platform organizes access with instances: deployments of the quantum
computing service that manage jobs, quantum and classical. You will see what its
plan and region decide, how an organization's access is planned and how
allocations and limits work.

You need to know what runtime jobs are. You do not need an account: it is all
design decisions and sample data.

## What an instance is

| An instance has |                                             |
| --------------- | ------------------------------------------- |
| a plan          | Open · Pay-As-You-Go · Flex · Premium       |
| a region        | `us-east` · `eu-de`                         |
| a CRN           | `crn:v1:bluemix:public:quantum-computing:…` |

You need one instance for each plan and each region you want to use. The region,
Washington (`us-east`) or Frankfurt (`eu-de`), decides which QPUs you see, where
compilation happens and where your data stays: circuits, parameters and results.
Everything that an instance's collaborators run counts toward its usage.

## The plans

| Plan          | Cost     | Particularity                     |
| ------------- | -------- | --------------------------------- |
| Open          | free     | 10 min / 28 days · only `us-east` |
| Pay-As-You-Go | per use  | optional cost limit               |
| Flex          | contract | limit during the contract         |
| Premium       | contract | limit per 28-day window           |

Open is free: up to ten minutes of QPU in a rolling window of twenty-eight days,
and only in `us-east`. Pay-As-You-Go charges per use, with an optional cost
limit. Flex and Premium are contracted with IBM and have allocated time; in Flex
the limit holds during the contract and in Premium per twenty-eight-day window.

In code you choose the instance by CRN or by name when you create the service;
if you do not give one, you see backends and jobs from all of them.

```python no-run
service = QiskitRuntimeService(instance="<CRN or name>")
```

## Plan an organization

Before creating anything you have to decide several things:

- How identities are defined: IBM Cloud users, users of another identity
  provider, or both.
- How many instances are needed and for what: for example, one per team. Jobs
  belong to the instance and all its users see them.
- Which users access which instances and whether they can delete jobs.
- How to organize access: with the collaborators group that is created with each
  instance, with your own groups or with resource groups, which separate
  instances rigidly, because an instance cannot change resource group.

## The configuration steps

1. Adjust IAM: the visibility of the user list and who can create API keys.
2. Create resource groups (optional).
3. Create the instances, with well-thought-out names, such as `qr_ml`.
4. Create a custom role and an access group per instance, with the minimum
   permissions.
5. Configure the identity provider and invite users.
6. Allow the IBM Cloud and region domains in the firewall.

## Allocations and limits

In Premium and Flex, the account has contracted time that is shared among
instances. The time allocated to each one is used by the fair-share scheduler
for its priority in the queue.

The allocation can also be a limit.

### Before seeing the limit, place a bet

A Premium instance has a usage limit and reaches it when it has one running job
and three queued. What do you think happens to those four jobs?

<details>
<summary>Result</summary>

The running one continues and the three queued ones wait until there is time.
Nothing is cancelled.

</details>

| On reaching the limit |                          |
| --------------------- | ------------------------ |
| running jobs          | continue                 |
| pending jobs          | stay in the queue        |
| cancellations         | none                     |
| new jobs              | wait until there is time |

Collaborators can keep submitting jobs, but they wait until there is time: in
Flex, until the limit is raised; in Premium, until the next window. If the
allocation is not a limit and it is exceeded, the jobs continue, but with lower
priority and longer queues.

**Think.** A Flex instance exceeded its allocated time, but the allocation was
not marked as a limit. What happens to its new jobs?

<details>
<summary>Answer</summary>

They continue, with lower priority and longer queues. Without a limit nothing is
blocked; the instance only loses priority in the fair share.

</details>

## The Open plan's rolling window

The Open plan's ten minutes are measured in a rolling window of twenty-eight
days: each day that passes, the oldest usages stop counting. Move today's day
and see which usages stay inside the window.

```figure
64-organizations
```

## Management by API and logs

Instances can be managed by program with IBM Cloud's Resource Controller API:
get, list, create and update instances, authenticating with a bearer token. The
CRN is encoded inside the path: its colons and slashes are encoded too.

```sh
curl --request GET \
  --url 'https://resource-controller.cloud.ibm.com/v2/resource_instances/<encoded_CRN>' \
  --header 'Authorization: Bearer <TOKEN>'
```

The response includes the standard fields and, in `extensions`, quantum fields:

| Field in `extensions`      | Meaning                            |
| -------------------------- | ---------------------------------- |
| `instance_limit_seconds`   | usage limit                        |
| `usage_allocation_seconds` | allocation (fair share)            |
| `backends`                 | allowed backends (`["ANY"]` = all) |

The same API is used to enable Qiskit Functions on an instance. And for
auditing, the service generates platform logs each time a job's state changes,
and IBM Cloud Logs Routing sends them wherever you configure.

## Your turn

Four exercises: build an instance's address with its encoded CRN, work out which
backends its list allows, fix the calculation of what is left in the rolling
window, and write what happens to jobs on reaching a limit or an allocation.

```exercise
instance-url
allowed-backends
remaining-in-window
jobs-after-limit
```

## To think about

- Why do you think reaching a limit leaves jobs in the queue instead of
  cancelling them? What would be lost if they were cancelled?
- Your lab has two teams and a shared project. How many instances would you
  create, and which would have a limit and which only an allocation?

## Summary

- An instance is a deployment of the service with a plan and a region; it is
  identified by its CRN.
- The plans: Open (10 min / 28 rolling days, only `us-east`), Pay-As-You-Go,
  Flex and Premium.
- The time allocation gives priority in the fair share; as a limit, it stops
  consumption without cancelling anything.
- The configuration is planned: IAM, resource groups, instances, access groups,
  identity provider and firewall.
- The Resource Controller API manages instances; `extensions` carries the limit,
  allocation and allowed backends.

To continue on your own:

- Design the structure of instances and groups for a lab with two teams and a
  shared project.
- Use the Resource Controller API to query the `extensions` fields of one of
  your instances.
- Original guides:
  [considerations-set-up-runtime](https://quantum.cloud.ibm.com/docs/en/guides/considerations-set-up-runtime),
  [quickstart-steps-org](https://quantum.cloud.ibm.com/docs/en/guides/quickstart-steps-org),
  [instances](https://quantum.cloud.ibm.com/docs/en/guides/instances),
  [allocation-limits](https://quantum.cloud.ibm.com/docs/en/guides/allocation-limits),
  [access-instances-platform-apis](https://quantum.cloud.ibm.com/docs/en/guides/access-instances-platform-apis)
  and [logging](https://quantum.cloud.ibm.com/docs/en/guides/logging).
