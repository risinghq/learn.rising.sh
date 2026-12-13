# Security and compliance

You will see how your data is protected and kept in IBM Cloud, which part of
security is yours and which is IBM's, and the network, audit and availability
tools you have.

You need to know instances, roles and permissions from the two previous lessons.
You do not need an account: the exercises use sample data.

## Your data

The data you store in IBM Cloud is encrypted at rest with a random key. Deleting
an instance removes all its content: jobs, results, parameters and programs.
With the Manager role you can also delete a single job. While you keep using the
service, IBM keeps your undeleted data for three years.

## Shared responsibility

Security is shared:

| IBM                        | You                      |
| -------------------------- | ------------------------ |
| infrastructure and updates | access with IAM          |
| notifying incidents        | protect your API keys    |
| high-availability SLA      | configure auditing       |
| versioning the APIs        | migrate versions on time |

IBM operates the infrastructure, delivers updates, notifies maintenance and
incidents, meets the service level agreements and versions the APIs. You manage
access with IAM, protect your keys, configure auditing, follow the notifications
and migrate to supported versions before the support for the previous one ends.

**Think.** An API key of your team appeared in a public repository. Whose
responsibility is it and what do you do?

<details>
<summary>Answer</summary>

Yours: revoke it at once, by deleting it in IBM Cloud API keys, and create
another. Protecting keys is the customer's responsibility.

</details>

That is why keys are not written in code: they are read from the environment. A
detector of keys in code looks for patterns such as `api_key = "…"` or
`token = '…'` with long values; a key read from an environment variable does not
count.

## Private connections and restrictions

Inside the IBM network, communication is always private. But your connection to
the platform goes over the internet, unless you use a virtual private endpoint
(VPE) from your virtual private cloud: then the traffic does not leave for the
public network.

| Region    | Private domain (VPE)                    |
| --------- | --------------------------------------- |
| `us-east` | `private.us-east.quantum.cloud.ibm.com` |
| `eu-de`   | `private.eu-de.quantum.cloud.ibm.com`   |

### Before the private network, place a bet

You have created a VPE from your virtual private cloud. Now you open the web
console in the browser, run a script with the Python SDK and make a call to the
REST API. Which of the three go over the private network?

<details>
<summary>Result</summary>

The SDK and the API, not the website. The VPE works with the API and the SDK;
the website still goes over the internet.

</details>

Context-based restrictions add one more layer: besides who you are, they check
where the request comes from, for example from certain networks. They do not
give access; they only restrict it.

## High availability

The service is deployed in three zones of each region, with no single point of
failure: if one zone goes down, requests continue through the others without
noticeable degradation.

After a regional disaster, IBM rebuilds the service. What is recommended for
you: create an instance in the other region and resend the affected jobs, unless
you need specific qubits of that region or you have data residency requirements;
in that case, wait for the recovery. With the Open plan there is also no other
region to go to: it only exists in `us-east`.

## Auditing and permissions

For auditing, the service generates activity events that IBM Cloud Activity
Tracker Event Routing sends wherever you configure, and that you can view and
alert on with IBM Cloud Logs. Each event corresponds to an action, and those
same actions are the permissions that make up the roles:

| Permission `quantum-computing.` | Required by                 |
| ------------------------------- | --------------------------- |
| `job.create`                    | `POST /v1/jobs`             |
| `job.cancel`                    | `POST /v1/jobs/{id}/cancel` |
| `device.read`                   | `GET /v1/backends`          |
| `instance-usage.read`           | `GET /v1/instances/usage`   |

There is an equivalent catalog for direct access to systems.

## Code security policies

And in your own environment: keep dependencies up to date with tools such as
Dependabot, which warn you when there are vulnerable versions. Each Qiskit
repository (the SDK, the client and the addons) publishes its security policy in
its `SECURITY.md`, with how to report vulnerabilities.

## Your turn

Three exercises with sample data: turn audit events into the permissions that
were exercised, extend a detector of keys written in code without flagging the
ones from the environment, and decide what to do after a regional outage
according to your plan, your qubits and the residency of your data.

```exercise
audit-permissions
keys-in-code
disaster-plan
```

## To think about

- An API key of your team appeared in a public repository. Describe in your own
  words what you do in the first ten minutes and why.
- In your Ising project, which part would depend on specific qubits of a region
  and which could you resend unchanged to another?

## Summary

- Data encrypted at rest; deleting an instance deletes all its content;
  three-year retention.
- Shared responsibility: IBM operates the service; you manage access, keys,
  auditing and versions.
- Network: VPE for private traffic (API and SDK, not the website) and
  context-based restrictions.
- High availability in three zones; after a regional disaster, another region if
  the qubits and the residency allow it.
- Auditing: Activity Tracker and `quantum-computing.*` permissions; Dependabot
  and `SECURITY.md` in each repository.

To continue on your own:

- Turn on Dependabot in a repository of yours that uses Qiskit.
- Check in the
  [responsibilities](https://quantum.cloud.ibm.com/docs/en/guides/responsibilities)
  guide what falls to you in disaster recovery.
- Original guides:
  [secure-data](https://quantum.cloud.ibm.com/docs/en/guides/secure-data),
  [responsibilities](https://quantum.cloud.ibm.com/docs/en/guides/responsibilities),
  [virtual-private-endpoints](https://quantum.cloud.ibm.com/docs/en/guides/virtual-private-endpoints),
  [ha-dr](https://quantum.cloud.ibm.com/docs/en/guides/ha-dr),
  [authorization-roles](https://quantum.cloud.ibm.com/docs/en/guides/authorization-roles),
  [security-policies](https://quantum.cloud.ibm.com/docs/en/guides/security-policies)
  and
  [context-based-restrictions](https://quantum.cloud.ibm.com/docs/en/guides/context-based-restrictions).
