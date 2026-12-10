# Expressions

::: warning Draft
This version may still change before it is published.
:::

An expression is a value computed when the file runs, such as the amount to charge. It is a `core:Expression`: an
object with one field, `expr`, written in [CEL](https://cel.dev), the Common Expression Language.

```json
{ "expr": "order.total" }
```

CEL has types and no loops of its own, so an expression always ends, and it can be checked before the file runs. An
expression MUST parse as CEL; a checker refuses one that does not, with `core.expression.syntax`.

## What an expression reads

An expression reads only these names, and the names the part around it gives:

| Name      | What it is                                                                                  |
| --------- | ------------------------------------------------------------------------------------------- |
| `records` | Each entity's records the person may read, by entity: `size(records.Post)`.                |
| `user`    | The person, `null` when they have not signed in: `user.id` and `user.role`.                 |

A pack adds names for its parts. The `app` pack gives `state`, the state of the screen, and `item`, the record a list
shows; a `food:Cart` gives `order`, the order of the person's table, so its `pay` action may charge `order.total`. An
expression has no clock, no network and no access to other data than these names, so the same file and the same data
always give the same value.

## Why CEL

CEL is an open specification with implementations in Go, Java, C++, Rust, Python and JavaScript, so every runtime
reads the same expression the same way. The verifier writes its rules in CEL too.
