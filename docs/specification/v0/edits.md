# Edits

::: warning Draft
This version may still change before it is published.
:::

A file changes by edits, not by being written again. An edit is a JSON Patch ([RFC 6902](https://www.rfc-editor.org/rfc/rfc6902)):
a list of operations on the file, such as "replace the price of the second item".

```json
[{ "op": "replace", "path": "/records/Item/1/price", "value": 2190 }]
```

- A program applies the whole edit to a copy of the file, checks the copy, and keeps it only when it passes. An edit
  that fails changes nothing, and its problems go back to whoever made it.
- An edit SHOULD be small: one change a person asked for. Small edits are easier to check, to explain and to undo.
- Every operation of RFC 6902 may be used. A `test` operation first makes an edit apply only to the file it was made
  for.

An agent that builds a file writes it once, and then changes it by edits, each checked before it is kept.
