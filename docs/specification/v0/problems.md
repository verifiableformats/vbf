# Problems

::: warning Draft
This version may still change before it is published.
:::

A checker tells each problem with a code that does not change, the place in the file as a JSON Pointer, and a sentence.
A code is an id, so that any program can say it in the reader's language. Each code has at least one example that
must fail, in its pack's `examples/fail/`.

When the file or a part does not have the shape of its kind, the checker reports the pack's shape code and stops
there: the other problems are looked for once the shapes are right. Problems of the checking itself, such as a
pack that cannot be found (`verifier.pack`) or a kind no pack declares (`verifier.kind`), have the
[verifier's codes](https://github.com/verifiableformats/verifier/blob/main/docs/specification/v0/report.md).

## core

| Code | The problem |
| ---- | ----------- |
| `core.shape` | The file does not have the shape of the format: no `$schema` or another one, a field not defined, a wrong type, a blank name, a block no contract defines, or an action or expression of the wrong shape. |
| `core.part.duplicate-id` | Another part has the same id. |
| `core.data.kind` | The entity's kind is in none of the packs the file uses. |
| `core.data.role` | The entity gives access to a role the file does not have. |
| `core.record.entity` | These records belong to an entity the file does not declare. |
| `core.record.duplicate-id` | Another record of the same entity has the same id. |
| `core.record.field` | The record has a field its entity does not declare. |
| `core.record.required` | The record lacks a field its entity requires. |
| `core.record.value` | The record has a value its field does not allow. |
| `core.link.entity` | A field links to an entity the file does not declare. |
| `core.link.record` | The record links to a record that is not in the file. |
| `core.action.go` | The action goes to a part that does not exist. |
| `core.action.need` | The action calls a block the file does not list in needs. |
| `core.action.operation` | The action calls an operation its block does not have. |
| `core.action.entity` | The action saves or removes a record of an entity the file does not declare. |
| `core.action.data` | The action saves or removes a record, and the file does not list the data block in needs. |
| `core.action.do-flat` | A sequence holds another sequence. |
| `core.expression.syntax` | The expression is not valid CEL. |

## Other packs

Every other pack lists its problems in its own README, beside the examples that fail with each:

| Pack | Its problems |
| ---- | ------------ |
| `app` | [vbf-pack-app](https://github.com/verifiableformats/vbf-pack-app#problems) |
| `workspace` | [vbf-pack-workspace](https://github.com/verifiableformats/vbf-pack-workspace#problems) |
| `site` | [vbf-pack-site](https://github.com/verifiableformats/vbf-pack-site#problems) |
| `food` | [vbf-pack-food](https://github.com/verifiableformats/vbf-pack-food#problems) |
| `content` | [vbf-pack-content](https://github.com/verifiableformats/vbf-pack-content#problems) |
| `country-br` | [vbf-pack-country-br](https://github.com/verifiableformats/vbf-pack-country-br#problems) |
