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

A pack published by someone other than the VBF maintainers has its publisher before its area, joined by a dot, as in
`maria.sushi@0.2.0`, and so do its kinds, as in `maria.sushi:Roll`. See [Packs](./packs#ids).

A kind MUST come from a pack the check loads: `core`, a pack the file lists in `uses`, or a pack one of them depends on.
A checker MUST refuse a file whose pack it cannot find at the pinned version, and a kind no loaded pack declares.

## Blocks

`needs` lists the blocks the runtime must provide before the file runs. Each block has an open contract in
[OpenAPI 3.1](https://spec.openapis.org/oas/v3.1.1), so that any runtime can provide it. An action that calls a block
MUST name one the file needs and one of its operations ([Actions](./actions#call)).

| Block      | What it does                                                          | Operations                                   |
| ---------- | --------------------------------------------------------------------- | -------------------------------------------- |
| `auth`     | Signs people in and out, and says who is signed in with which roles.  | `sign_in`, `sign_out`, `me`                  |
| `data`     | Keeps the records of the file's entities, checking every write.       | `list`, `create`, `get`, `update`, `delete`  |
| `orders`   | Takes table orders, prices them from the menu, moves them through the kitchen. | `place`, `list`, `get`, `advance`, `cancel` |
| `payments` | Charges people through the place's payment provider, and refunds them. | `charge`, `get`, `refund`                   |
| `fiscal`   | Issues the fiscal document a sale needs in the place's country.       | `issue`, `get`, `cancel`                     |

The contracts are in the [`blocks/`](https://github.com/verifiableformats/vbf/tree/main/blocks) folder of the
repository. A runtime that provides a block MUST implement every operation of its contract.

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
