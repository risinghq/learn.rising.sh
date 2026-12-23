# Hints

1. `save_account` writes the account to a JSON file; `saved_accounts` reads it
   back.
2. Pass `filename=path`, the account name in `name`, the key in `token` and the
   instance in `instance`. `set_as_default` makes it the default account.
3. Open `path` with `Path(path).read_text()` and see whether you can read the
   key.
