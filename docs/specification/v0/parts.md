# Parts

::: warning Draft
This version may still change before it is published.
:::

`parts` is a list of what is built: screens, texts, buttons, a menu. Every part is an object with an `id`, a `kind` and
the fields its kind defines.

| Field  | Meaning                                                                                       |
| ------ | --------------------------------------------------------------------------------------------- |
| `id`   | 1 to 40 of `a` to `z`, `0` to `9` and `-`, starting with a letter or a digit. Unique in the file. |
| `kind` | `pack:Kind`, such as `app:Screen`. The kind's schema gives the other fields.                  |

Parts link to each other by id: a screen lists its `children`, an action goes to a screen. A link to an id that is not a
part of the file is a problem.

## Kinds

A kind is defined by a pack, with a JSON Schema for its fields, rules and examples. A part's fields are checked against
the schema of its kind, so a field the kind does not define, or one of the wrong type, is a problem of that pack, such
as `app.shape`.

Kinds are used in three places:

- a part, by its `kind` field;
- a record, by the kind of its entity ([Data](./data));
- inside another kind, where its pack says so, such as each option of a `food:MenuItem`, which is a `food:Modifier`.

## The core pack

The core pack defines two kinds that other kinds use inside them:

| Kind              | Where                                       | See                         |
| ----------------- | ------------------------------------------- | --------------------------- |
| `core:Action`     | `on` of a button, `pay` of a cart, and more | [Actions](./actions)        |
| `core:Expression` | values computed when the file runs          | [Expressions](./expressions) |

## The app pack

| Kind         | Fields                                                                                           |
| ------------ | ------------------------------------------------------------------------------------------------ |
| `app:Screen` | `title`, `children` (the parts it shows, in order), `start` (opens first), `role` (only this role opens it). |
| `app:Text`   | `text`.                                                                                          |
| `app:Button` | `label`, `on` (an action).                                                                       |
| `app:List`   | `source` (an entity), `show` (1 to 4 fields of each row), `on_select` (an action).                |

Exactly one screen opens first, and it never asks for a login. Every other part sits on exactly one screen, and a screen
never sits inside another one: a person goes from screen to screen by actions.

## The food pack

| Kind           | Fields                                                                 |
| -------------- | ---------------------------------------------------------------------- |
| `food:Menu`    | `items`: the entity of `food:MenuItem` it shows, by section.           |
| `food:Cart`    | `orders` and `tables`: the entities it places orders in and for; `pay`: the action that pays. |
| `food:Kitchen` | `orders`: the entity of `food:Order` whose open orders it shows.       |

A kitchen sits only on a screen for a role that signs in. The records of the food pack are on the [Data](./data#the-food-pack) page.
