# Accounts, access groups and users

An IBM Cloud account contains users and service instances. You will see how
access policies are organized, which roles suit each task and how users are
invited and managed.

You need to know what an instance is (the previous lesson). You do not need an
account: the exercises work with sample permission lists.

## The structure of an account

```text
account → users → access groups (policies) → instances
```

Each user is assigned access policies, which give permissions over instances,
and policies are grouped into access groups, the usual way to manage them. By
default, all the users of an account see each other; this can be restricted.

## Two families of roles

Roles come in two families: platform roles manage resources and service roles
act inside the instance.

| Platform      |                               |
| ------------- | ----------------------------- |
| Viewer        | view instances                |
| Operator      | + manage credentials          |
| Editor        | + create and delete instances |
| Administrator | everything                    |

| Service |                             |
| ------- | --------------------------- |
| Reader  | read-only, for example jobs |
| Writer  | + run jobs                  |
| Manager | + instances, limits, cancel |

Many actions combine both: to run jobs you need the Writer service role and the
Viewer platform role on the instance.

## Access groups

Each instance created from the platform comes with its collaborators group. For
administration it is recommended to also create an IBM Quantum administrators
group, with these policies:

| Policy                              | Roles                   |
| ----------------------------------- | ----------------------- |
| IBM Quantum Compute Service         | Manager + Administrator |
| All account management services     | Viewer                  |
| All IAM Account Management services | Administrator           |
| Support Center                      | Administrator           |

Groups are created from the console, the CLI or the IBM Cloud API:

```sh
ibmcloud iam access-group-create GROUP_NAME -d "IBM Quantum administrators"
```

## Custom roles

When the predefined roles do not fit, you create custom roles by choosing
specific actions of the service.

### Before custom roles, place a bet

A custom role is made of these seven actions:

```text
quantum-computing.device.read
quantum-computing.job.create
quantum-computing.job.read
quantum-computing.job.cancel
quantum-computing.program.read
quantum-computing.program.delete
quantum-computing.user.logout
```

Can a user with this role delete a job (`DELETE /v1/jobs/{id}`)?

<details>
<summary>Result</summary>

No. Deleting jobs is `quantum-computing.job.delete`, a separate action that is
not in the list. Creating, cancelling or deleting programs do not include it.

</details>

Deleting programs is not deleting jobs: they are different actions. For a role
that works with jobs on instances you add the seven actions above and,
optionally, `quantum-computing.job.delete`. Another example: a role that only
sees the usage analytics, `instance-usage.read`.

A useful pattern: two roles, a reader without cancel, delete or update actions,
and a writer with all of them, each in its own group.

| Role       | Actions                     |
| ---------- | --------------------------- |
| `MLreader` | no cancel, delete or update |
| `MLwriter` | all actions                 |

## Invite and manage users

Create the instances before inviting. From Access management, in the platform,
you invite by email and assign groups; the user receives the invitation and will
see the new account in their selector. If they already have an IBM Cloud
account, they are also invited from IAM; they cannot be managed until they
accept and sign in once.

When you remove someone from an instance, they stop seeing its jobs, but the
others keep seeing them.

For single sign-on you connect an external identity provider, by SAML or with
App ID, and with dynamic rules users are assigned to groups on their own. One
caution: in dynamic rules do not use values that are substrings of others, such
as `ml` and `chemlab`: the rule for `ml` would also give access to `chemlab`.

**Think.** A student must be able to run jobs on an instance, but not create
instances or cancel other people's jobs. Which roles do you give her on that
instance?

<details>
<summary>Answer</summary>

Writer as a service role and Viewer as a platform role: Writer allows running
jobs and Viewer allows seeing the instance, without management permissions.

</details>

## Your turn

Three exercises on permissions: compute which API calls a role allows, derive a
reader role by removing cancel, delete and update, and detect values that are
substrings of others so that a dynamic rule does not give more access than you
intend.

```exercise
role-calls
reader-role
value-conflicts
```

## To think about

- The guide recommends giving each person the minimum permissions. What concrete
  risk does an organization run that gives Manager to everyone?
- Your team has students, researchers and a person who audits usage. Which
  access groups would you create and which roles would each one have?

## Summary

- An account has users, instances, access policies and access groups.
- Platform roles (Viewer, Operator, Editor, Administrator) and service roles
  (Reader, Writer, Manager); running jobs needs Writer + Viewer.
- Custom roles are made of specific actions (`quantum-computing.*`); each action
  opens specific calls.
- Users are invited from Access management or IAM, or come from an identity
  provider; watch out for substrings in dynamic rules.

To continue on your own:

- Review the actions of the Quantum Compute Reader, Writer and Manager roles in
  [IAM Roles](https://cloud.ibm.com/iam/roles).
- Design a read-only custom role for auditors.
- Original guides:
  [cloud-account-structure](https://quantum.cloud.ibm.com/docs/en/guides/cloud-account-structure),
  [access-groups](https://quantum.cloud.ibm.com/docs/en/guides/access-groups),
  [custom-roles](https://quantum.cloud.ibm.com/docs/en/guides/custom-roles),
  [invite-and-manage-users](https://quantum.cloud.ibm.com/docs/en/guides/invite-and-manage-users),
  [manage-appid](https://quantum.cloud.ibm.com/docs/en/guides/manage-appid) and
  [manage-cloud-users](https://quantum.cloud.ibm.com/docs/en/guides/manage-cloud-users).
