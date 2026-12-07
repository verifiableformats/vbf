# Versions

::: warning Draft
This version may still change before it is published.
:::

## The format

Every file names its version in `$schema`. This version is `vbf/0`, a draft: until version 1 is published, a new draft
may change anything, and a file is checked again against it.

From version 1, a later version that only adds optional fields keeps the major number, so a valid file stays valid. A
change that makes a valid file invalid, or changes what one means, takes a new major number. A checker refuses a major
version it does not know.

## Packs

A pack has a version of three whole numbers, as in [Semantic Versioning](https://semver.org), and a file pins the exact
version it uses. A new version of a pack:

| Change                                                                 | Version                     |
| ---------------------------------------------------------------------- | --------------------------- |
| A fix to a sentence, or a new example                                  | patch: `0.1.0` to `0.1.1`   |
| A new kind, a new optional field, or a new rule a valid file still passes | minor: `0.1.0` to `0.2.0` |
| A field removed or renamed, or a rule a valid file may now fail        | major: `0.1.0` to `1.0.0`   |

While a pack's major number is 0, a minor version may also break, as Semantic Versioning allows.

## Data across versions

When a new version of a pack changes the shape of its records, the records a runtime keeps move with it, by a
migration: the edits that take each record from the old shape to the new one. A runtime MUST rehearse a migration on a
copy of the data, keep the old version until the copy passes the checker, and be able to go back. The file format of a
migration is defined with the runtime's data block.
