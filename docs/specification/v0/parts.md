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

The `app` pack is the interface every app is made of. Its fields are in
[its repository](https://github.com/verifiableformats/vbf-pack-app#readme).

| Kinds                                          | What they are                                          |
| ---------------------------------------------- | ------------------------------------------------------ |
| `app:Screen`                                   | A screen: its `title`, its `children` in order, the screen that opens first (`start`), the role it is for (`role`) and its `state`. |
| `app:Text`, `app:Image`                        | Words, fixed or worked out from an expression, and pictures. |
| `app:Button`, `app:List`                       | An action (`on`), and the records of an entity, one row each (`on_select`). |
| `app:TextField`, `app:Choice`, `app:DateField`, `app:CheckBox` | Fields, each bound (`bind`) to a value of the screen's state, with `check`. |
| `app:Row`, `app:Column`, `app:Card`, `app:Tabs` | Containers that hold other parts.                     |

Exactly one screen opens first, and it never asks for a login. Every other part sits in exactly one screen or container
and reaches a screen, and a screen never sits inside anything: a person goes from screen to screen by actions.

A screen's `state` names the values it keeps while it is open, each with a JSON Schema type and an optional `start`.
Fields bind to them with a JSON Pointer, actions [set](./actions#set) them, a screen opens with some of them given by
[go](./actions#go), and expressions read them as `state`. Every part but a screen may be shown on a condition,
`visible`, and buttons and fields pressed or edited on one, `enabled`.

## The food pack

| Kind           | Fields                                                                 |
| -------------- | ---------------------------------------------------------------------- |
| `food:Menu`    | `items`: the entity of `food:MenuItem` it shows, by section.           |
| `food:Cart`    | `orders` and `tables`: the entities it places orders in and for; `pay`: the action that pays. |
| `food:Kitchen` | `orders`: the entity of `food:Order` whose open orders it shows.       |

A kitchen sits only on a screen for a role that signs in. The records of the food pack are on the [Data](./data#the-food-pack) page.
