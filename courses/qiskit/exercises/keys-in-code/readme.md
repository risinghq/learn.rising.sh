# Keys written in the code

`files_with_keys(files)` takes a dictionary from name to text. It returns the
sorted names that contain a key written in the code. But its pattern only
recognizes `apikey` with double quotes. Fix it. It must also recognize `api_key`
and `token`, with single or double quotes, and values of 20 characters or more.
A key read from the environment and a short value do not count.
