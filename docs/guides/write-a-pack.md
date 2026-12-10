# Write a pack

A pack brings the kinds of one area, the rules of that area and the examples that prove them. Each pack lives in a
repository of its own, and the [food pack](https://github.com/verifiableformats/vbf-pack-food) is a full one to read alongside this
guide.

## Choose the layer

A pack is an interface pack (parts a person uses), a domain pack (the records and rules of one area of work) or a
country pack (what one country's law asks). It may depend only on packs of its own layer or below, so pick the lowest
layer that fits, and write it in `pack.json` `layer`: a kanban board that shows any record is an interface part; the
posts it shows belong to a domain. The [Packs](../specification/v0/packs) page has the layers, the ids and how a pack
is published.

## The folder

```
vbf-pack-food/
├── pack.json      id, version, layer, the packs it depends on, its kinds, where they are, its values
├── kinds/         one JSON Schema per kind
├── rules.json     the rules, each a CEL check with a strength, a sentence and an origin
├── examples/      cases.json, with files in pass/ and fail/
├── tools/         check.mjs, which confirms that every rule is documented and fails an example
└── README.md
```

The exact fields of `pack.json` and `rules.json` are defined by the
[verifier specification](https://github.com/verifiableformats/verifier/blob/main/docs/specification/v0/packs.md).

## Kinds

A kind is a JSON Schema. It accepts only the fields it defines, so a mistyped field is told. Keep each kind to what a
person of the area would name: a menu item, an option, a table.

## Rules

A rule says one thing that must be true, as a CEL check, with:

- a code that never changes, such as `food.order.line-price`;
- a strength: `law` (nobody waives it), `craft` (only the pack's maintainers change it), or `practice` (a person may
  waive it in one place, with a record);
- a sentence that tells the problem in plain words;
- an origin: where the rule came from, such as a real failure.

## Examples

Every rule has at least one file that must fail with exactly its code, and the pack has files that must pass. When a
file passes that should not have, the fix starts with a new example that fails, then the rule that catches it.
