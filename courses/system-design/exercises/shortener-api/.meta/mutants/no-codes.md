# URL shortener: API and storage

## API

`POST /links` returns a code. `GET /{code}` returns a `302` to the long URL, or
`404`.

## Data model

One record per link, `code → url`, in a key-value store.

## Short codes

> How a code is made, how many characters it has, and what happens when a new
> code is already taken.

## Check

- [x] Each endpoint names its method, path, input, response and errors.
- [x] I chose 301 or 302 for the redirect and said what the choice costs.
- [x] My store fits a lookup of one key, about 4,000 times a second.
- [x] My codes leave room for far more than 6 billion links.
- [x] I said what happens when two links get the same code.
