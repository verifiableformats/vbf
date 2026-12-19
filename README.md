# Verifiable Build Format

VBF is an open file format for what is built, such as an app. A person or an agent writes the file from large parts
that are already tested, a checker proves it with the rules of each area, and a runtime runs it as it is, without
generating code.

**Status:** version 0 is a draft. It may change in any way before version 1 is published.

## A file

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

`uses` pins the packs the file is built from. Each part has an id and a kind from one of those packs, and the pack's
rules say what makes it right. A restaurant menu with options, table orders and a kitchen is in
[`examples/restaurant-menu.vbf.json`](examples/restaurant-menu.vbf.json).

## Packs

A pack brings the kinds of one area, the rules of that area and the examples that prove each rule. The core pack lives
here, with the format; every other pack lives in a repository of its own:

| Pack                                                  | What it brings                                                     |
| ----------------------------------------------------- | ------------------------------------------------------------------ |
| [`core`](packs/core)                                  | The shape of any file, actions, expressions and the links by id.   |
| [`app`](https://github.com/verifiableformats/vbf-pack-app)               | Screens, texts, buttons and lists.                                 |
| [`site`](https://github.com/verifiableformats/vbf-pack-site)             | The rules a file keeps to be published as a site of static pages.  |
| [`food`](https://github.com/verifiableformats/vbf-pack-food)             | Menus, options, tables, orders, a cart and a kitchen.              |
| [`country-br`](https://github.com/verifiableformats/vbf-pack-country-br) | Brazil: the business, NFC-e for each sale, item tax data and LGPD. |

## What is in this repository

| Path                                               | What it is                                                         |
| -------------------------------------------------- | ------------------------------------------------------------------ |
| [`docs/specification/v0/`](docs/specification/v0)  | The specification of version 0, one page per part.                 |
| [`packs/core/`](packs/core)                        | The core pack: kinds, rules and examples that must pass or fail.   |
| [`blocks/`](blocks)                                | The OpenAPI contracts of the blocks a runtime provides.            |
| [`examples/`](examples)                            | Complete apps.                                                     |
| [`skills/vbf-apps/`](skills/vbf-apps)              | An [Agent Skill](https://agentskills.io) that teaches agents to write VBF. |
| [`docs/`](docs)                                    | The text of [verifiableformats.org/vbf](https://verifiableformats.org/vbf). |
| [`tools/`](tools)                                  | The check that keeps all of the above in agreement.                |

The JSON Schema of a file is [`packs/core/vbf-0.schema.json`](packs/core/vbf-0.schema.json), published as
`https://verifiableformats.org/schema/vbf-0.schema.json`.

## Checking the repository

Files and packs are checked by the [verifier](https://github.com/verifiableformats/verifier). With its `verify` command
on the path and Node.js 20 or later:

```sh
npm ci
npm test
```

It fetches the other official packs at the commits [`tools/packs.json`](tools/packs.json) pins and runs every pack's
examples against this core pack. It checks the example apps and the files the skill shows, confirms that every rule of
the core pack has a problem on the specification's list and an example that fails with it, and checks the block
contracts against OpenAPI 3.1 and every call made to them.

## Part of Verifiable Formats

VBF is one of the [Verifiable Formats](https://verifiableformats.org), with [VPF](https://verifiableplanformat.org) for
plans and the verifier that checks both.

## License

The specification, schemas, packs and tools are licensed under [Apache 2.0](LICENSE). The text of the guides and the
specification is also available under [CC BY 4.0](LICENSE-DOCS).
