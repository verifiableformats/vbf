# Overview

::: warning Draft
This version may still change before it is published.
:::

The key words "MUST", "MUST NOT", "SHOULD", "SHOULD NOT" and "MAY" are to be read as described in
[RFC 2119](https://www.rfc-editor.org/rfc/rfc2119) and [RFC 8174](https://www.rfc-editor.org/rfc/rfc8174) when, and
only when, they appear in capitals.

The Verifiable Build Format (VBF) is a file format for what is built: an app, and later other things. A person or an
agent writes the file from large pieces that are already tested, a checker proves the file before it runs, and a
runtime runs it as it is, without generating code.

## The three parts

| Part      | What it is                                                                                 | Changes    |
| --------- | ------------------------------------------------------------------------------------------ | ---------- |
| Core      | How any file is put together: [the file](./file), [parts](./parts), [data](./data), [actions](./actions) and [expressions](./expressions). | Seldom     |
| Packs     | The kinds of one area, with the rules of that area and the examples that prove the rules.  | Per area   |
| Renderers | What turns a file into something a person uses, such as screens ([Rendering](./rendering)) or the pages of a site ([Sites](./sites)). | Per target |

A new area is a new pack and changes nothing in the core. A new target is a new renderer and changes no file.

## The rules a program keeps

1. A file runs only after it passes the checker, with every pack it uses.
2. A file holds data and expressions, never code. What a file does comes from the kinds of its packs.
3. A problem is told with a stable code, the place in the file and a plain sentence, so that whoever wrote the file
   can fix it.
4. A change to a file is an edit that is checked before it is kept ([Edits](./edits)).

## Terms

- **File**: a file in this format.
- **Pack**: a folder of kinds, rules and examples for one area, with an id and a version, such as `food@0.1.0`. The
  folder layout is defined by the [verifier specification](https://github.com/verifiableformats/verifier/blob/main/docs/specification/v0/packs.md).
- **Kind**: a type of part or of record, written `pack:Kind`, such as `app:Screen` or `food:MenuItem`.
- **Checker**: a program that tells whether a file may run and, if not, why. The verifier, run with the packs the file
  uses, is a checker.
- **Runtime**: a program that runs a file: it keeps its data, draws its screens and calls its blocks.
- **Block**: a service the runtime provides, such as orders or payments, described by an open contract.
- **Person**: whoever uses what is built. A role says which person may do what ([Data](./data#roles)).

## The official packs

Packs come in four layers, core, interface, domain and country, and anyone may publish one: see [Packs](./packs).

| Pack                            | Layer     | Kinds                                                                |
| ------------------------------- | --------- | -------------------------------------------------------------------- |
| [`core`](./parts#the-core-pack) | Core      | `Action`, `Expression`. Always applies.                              |
| `app`                           | Interface | `Screen`, `Text`, `Image`, `Button`, `List`, `TextField`, `Choice`, `DateField`, `CheckBox`, `Row`, `Column`, `Card`, `Tabs`. |
| `workspace`                     | Interface | `Table`, `Board`, `Calendar`, `Metric`.                              |
| `food`                          | Domain    | `MenuItem`, `Modifier`, `Table`, `Order`, `Menu`, `Cart`, `Kitchen`. |
| `site`                          | Interface | No kinds: the rules a file keeps to be published as a site.          |
| `content`                       | Domain    | `Post`, `Channel`.                                                   |
| `country-br`                    | Country   | `Business`, `ItemTax`.                                               |
