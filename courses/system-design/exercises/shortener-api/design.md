# URL shortener: API and storage

## API

> Each endpoint: method, path, input, the response, and its errors.

## Data model

> What one record holds, the store that keeps it, and why that store fits the
> queries.

## Short codes

> How a code is made, how many characters it has, and what happens when a new
> code is already taken.

## Check

- [ ] Each endpoint names its method, path, input, response and errors.
- [ ] I chose 301 or 302 for the redirect and said what the choice costs.
- [ ] My store fits a lookup of one key, about 4,000 times a second.
- [ ] My codes leave room for far more than 6 billion links.
- [ ] I said what happens when two links get the same code.
