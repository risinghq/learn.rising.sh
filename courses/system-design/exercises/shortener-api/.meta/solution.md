# URL shortener: API and storage

## API

`POST /links` with `{ "url": "…" }` returns `201 { "code": "a8Kx2Qp" }`, or
`400` for a bad URL. `GET /{code}` returns a `302` to the long URL, or `404`.

A `302` keeps every click on our servers, so links can be removed and counted; a
`301` would save load but browsers would cache it for good.

## Data model

One record per link, `code → url, created_at`, in a key-value store. Every query
is a lookup of one code.

## Short codes

Seven random base-62 characters, 3.5 × 10¹² codes. A conditional insert fails on
a taken code, and the service draws another.

## Check

- [x] Each endpoint names its method, path, input, response and errors.
- [x] I chose 301 or 302 for the redirect and said what the choice costs.
- [x] My store fits a lookup of one key, about 4,000 times a second.
- [x] My codes leave room for far more than 6 billion links.
- [x] I said what happens when two links get the same code.
