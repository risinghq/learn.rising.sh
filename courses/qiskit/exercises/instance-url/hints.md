# Hints

1. The CRN is a single path segment, so even its slashes are encoded.
2. `urllib.parse` already has a function that encodes text for a URL.
3. `urllib.parse.quote(text, safe="")` encodes the slashes too.
