# Packs

::: warning Draft
This version may still change before it is published.
:::

The core says how any file is put together. Everything else a file can say comes from packs: the parts on its screens,
the records of its area, the rules of its country. Packs are how VBF grows without growing the core, and how the people
who know an area keep its rules, each in their own repository.

## Four layers

Every pack belongs to one layer, and a pack MAY depend only on packs of its own layer or of the layers below it.

| Layer     | What its packs bring                                                     | Examples                                  |
| --------- | ------------------------------------------------------------------------ | ----------------------------------------- |
| Core      | How any file is put together: actions, expressions, data, roles.         | `core`                                    |
| Interface | How a person uses what is built: parts, the state of a screen, layout.   | `app`, `device`, `workspace`, `site`      |
| Domain    | What an area of work is made of: its records, its parts and its rules.  | `food`, `content`, `store`, `booking`     |
| Country   | What the law of one country asks of the areas above it.                 | `country-br`                              |

- **Interface packs** give the parts a person sees and touches, and the names their expressions read, such as `state`
  and `item`. They know nothing of any area: a table shows records of any kind. Parts that need something a target may
  not have, such as a camera, go in their own pack, `device`, and each says what happens where it is missing.
- **Domain packs** give the kinds of one area, such as `food:MenuItem` or `content:Post`, the parts made for it, such
  as a cart or a kitchen, and the rules people of that area keep. A domain pack builds its parts on interface packs and
  never redefines them.
- **Country packs** give the records and the rules that a country's law asks for: taxes, fiscal documents, payment
  methods, personal data. Their rules have the strength `law`. See [Country packs](./country-packs).

A pack says its layer in `pack.json` `layer`: `core`, `interface`, `domain` or `country`. It depends on the packs below
it in `depends`, with exact versions, and the checker refuses a pack that depends on a pack of a higher layer. A file
lists in `uses` every pack whose kinds it names; the checker adds the packs those depend on.

## Ids

A pack id is an area name, or a publisher and an area name joined by a dot. Each name is 1 to 40 of `a`-`z`, `0`-`9`
and `-`, starting with a letter. A pack's kinds are written `id:Kind`, and its problem codes start with `id.`.

| Who publishes          | Id                            | Kinds               | Example             |
| ---------------------- | ----------------------------- | ------------------- | ------------------- |
| The VBF maintainers    | the area alone                | `food:MenuItem`     | `food@0.1.0`        |
| Anyone else            | `publisher.area`              | `maria.sushi:Roll`  | `maria.sushi@0.2.0` |

The publisher is the GitHub account or organization that owns the pack's repository. An id without a publisher is an
official pack; nobody else may publish one. The ids `core`, `verifier`, `criteria` and every `country-` id are
reserved.

## Repositories

Each pack lives in a repository of its own, named `vbf-pack-` and its area, such as `vbf-pack-food` or, for Maria's
pack, `maria/vbf-pack-sushi`. The repository carries the GitHub topic `vbf-pack`, so that people and agents find it.
The repository [`vbf-pack`](https://github.com/verifiableformats/vbf-pack) is a template with the folder already laid
out, and [Write a pack](../../guides/write-a-pack) walks through it.

A pack MUST hold, and its checks MUST prove:

1. a JSON Schema for each kind, accepting only the fields it defines;
2. rules, each with a code that never changes, a strength, a plain sentence and an origin;
3. examples: files that pass, and for every rule at least one file that fails with exactly its code;
4. a README that lists every problem code under `## Problems`.

A release is a Git tag `v` and the version, such as `v0.2.0`, whose `pack.json` holds the same version. Versions follow
[Versions](./versions#packs).

## Official and community packs

::: info Being set up
The template, the catalog and publisher ids in the verifier are being set up. Until they are, a community pack is
found by its `vbf-pack` topic and checked from its folder with `verify check --packs`.
:::

Every pack is checked by the same verifier with the same rules: an official pack has no power a community pack lacks.
What differs is who keeps it:

- **Community packs** are kept by whoever publishes them, under their own name, in their own repository. They are
  listed in the [catalog](https://github.com/verifiableformats/packs) by a pull request that adds the pack's
  repository; the catalog checks that the pack passes its own examples.
- **Official packs** are kept by the VBF maintainers, who review every change. A community pack used by many files MAY
  become official: its publisher proposes it, the maintainers review it, and it is published under the area alone, with
  the publisher credited in its README.

Two packs MAY cover the same area. The files that use them, and the failures found in real use, decide which one grows.

## What a pack never holds

A pack holds data: schemas, rules in CEL and examples. It never holds code that runs on a person's device, nor keys,
passwords or the address of a service. What a part does comes from the renderer, and what a block does comes from the
runtime that provides it.
