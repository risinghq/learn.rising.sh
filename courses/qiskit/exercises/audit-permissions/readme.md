# Permissions in the audit

Complete `exercised_permissions(events)`. Each event is an API call such as
`POST /v1/jobs`. Return a dictionary with how many times each permission was
exercised, according to `REQUIRES`. Ignore the events that `REQUIRES` does not
know.
