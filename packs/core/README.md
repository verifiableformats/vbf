# core

The pack every VBF file uses. It holds the shape of the file ([`vbf-0.schema.json`](vbf-0.schema.json)), the kinds
`core:Action` and `core:Expression`, and the rules that tie a file together: unique ids, links that reach a part, kinds
from the packs the file uses, roles that exist, and calls to blocks the file declares and operations their contracts
have.

- Specification: [the file](../../docs/specification/v0/file.md), [parts](../../docs/specification/v0/parts.md),
  [data](../../docs/specification/v0/data.md), [actions](../../docs/specification/v0/actions.md),
  [expressions](../../docs/specification/v0/expressions.md).
- Problems: the `core.*` codes on [the problems page](../../docs/specification/v0/problems.md).
- Examples: [`examples/cases.json`](examples/cases.json).
