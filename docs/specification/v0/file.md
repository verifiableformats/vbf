# The file

::: warning Draft
This version may still change before it is published.
:::

A file is one JSON text ([RFC 8259](https://www.rfc-editor.org/rfc/rfc8259)), encoded in UTF-8. Its name SHOULD end in
`.vbf.json`. Its JSON Schema is [`vbf-0.schema.json`](https://verifiableformats.org/schema/vbf-0.schema.json), kept in the
repository as the shape of the core pack, at `packs/core/vbf-0.schema.json`.

The file is one object:

| Field     | Required | Meaning                                                                                   |
| --------- | -------- | ----------------------------------------------------------------------------------------- |
| `$schema` | yes      | Always the string `vbf/0`.                                                                |
| `name`    | yes      | What is built, in the words of whoever asked for it. 1 to 200 characters.                |
| `uses`    | no       | The packs the file uses, each as `id@version`, such as `food@0.1.0`.                      |
| `needs`   | no       | The blocks the runtime must provide: `auth`, `data`, `orders`, `payments`, `fiscal`.      |
| `roles`   | no       | Who uses what is built, besides anyone ([Roles](./data#roles)).                           |
| `data`    | no       | The entities, each of one kind ([Data](./data)).                                          |
| `records` | no       | The records each entity starts with ([Records](./data#records)).                          |
| `parts`   | yes      | 1 to 1000 parts, each of one kind ([Parts](./parts)).                                     |

The core accepts only these fields. A checker MUST refuse a file with another field, so that a mistyped name is told
and not passed over. A file whose `$schema` is not `vbf/0` is not a file of this version, and a checker MUST NOT read
it as one.

## Packs

`uses` pins every pack the file uses to one version. A version is three whole numbers, as in
[Semantic Versioning](https://semver.org): `app@0.1.0`, never `app` or `app@0.1`. The core pack always applies and is
not listed. A pack also brings the packs it depends on, such as `food`, which depends on `core` and `app`.

A kind MUST come from a pack the check loads: `core`, a pack the file lists in `uses`, or a pack one of them depends on.
A checker MUST refuse a file whose pack it cannot find at the pinned version, and a kind no loaded pack declares.

## Blocks

`needs` lists the blocks the runtime must provide before the file runs. Each block has an open contract, so that any
runtime can provide it. An action that calls a block MUST name one the file needs ([Actions](./actions#call)).

## Example

```json
{
  "$schema": "vbf/0",
  "name": "Hello",
  "uses": ["app@0.1.0"],
  "parts": [
    { "id": "home", "kind": "app:Screen", "title": "Hello", "start": true, "children": ["hello"] },
    { "id": "hello", "kind": "app:Text", "text": "Hello, world." }
  ]
}
```
