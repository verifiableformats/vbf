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
| `app:Screen`                                   | A screen: its `title`, shown unless `hide_title`, its `children` in order, the screen that opens first (`start`), the role it is for (`role`) and its `state`. |
| `app:Text`, `app:Image`                        | Words, fixed or worked out from an expression, and pictures. |
| `app:Button`, `app:List`                       | An action (`on`) with fixed words (`label`) or words worked out from an expression (`value`), an `icon` before them or alone (`label_hidden`), that stands out as its `variant` says, and the records of an entity, one row each (`on_select`), kept by `filter`, ordered by `sort`, cut at `limit`, each drawn with the fields of `show` or a part (`template`), with `empty` words while none is left. |
| `app:TextField`, `app:Choice`, `app:DateField`, `app:CheckBox` | Fields, each bound (`bind`) to a value of the screen's state, with `check`; a text field may show `placeholder` words and keep its label for assistive technology only (`label_hidden`). |
| `app:Icon`, `app:Divider`, `app:Video`, `app:Audio` | An icon, named from the shared set or drawn from SVG path data (`{ "path" }`), a line, and media to play. |
| `app:Slider`                                   | A field that picks a number between two ends (`min`, `max`, `steps`). |
| `app:Row`, `app:Column`, `app:Card`, `app:Tabs`, `app:Modal` | Containers that hold other parts, or show them above the screen. |
| `app:Design`                                   | How the whole app looks, in CSS: `variables`, the style of the `app`, of each kind of part (`kinds`), named `styles`, `keyframes` and `fonts`. |

Exactly one screen opens first, and it never asks for a login. Every other part but the design sits in exactly one
screen or container and reaches a screen, and a screen never sits inside anything: a person goes from screen to screen
by actions.

A screen's `state` names the values it keeps while it is open, each with a JSON Schema type and an optional `start`.
Fields bind to them with a JSON Pointer, actions [set](./actions#set) them, a screen opens with some of them given by
[go](./actions#go), and expressions read them as `state`. Every part but a screen may be shown on a condition,
`visible`, and buttons and fields pressed or edited on one, `enabled`.

A list with a `template` draws that part, and the parts inside it, once for each record. They read the record as
`item`, and so do the list's `filter` and the actions of buttons inside the template, which act on the record of their
row. The template sits in the list and in no screen or container of its own.

Every part may have a `style`, in CSS: the CSS property names in camelCase, as React and React Native write them, with
CSS values. A style also sets custom properties (`--name`), and holds declarations for a state (`:hover`, `:active`,
`:focus-visible`, `:disabled`, `:checked`) or a media condition (`@media`). It may name a style of the design instead,
or list names and declarations, applied in order. An entry of the list may hold only `when` an expression is true, such
as an outline on the chosen card. There are no selectors: each part says which styles it uses. A value
never loads an address, so a design's only calls are its fonts. A file has at most one design.

## The food pack

| Kind           | Fields                                                                 |
| -------------- | ---------------------------------------------------------------------- |
| `food:Menu`    | `items`: the entity of `food:MenuItem` it shows, by section.           |
| `food:Cart`    | `orders` and `tables`: the entities it places orders in and for; `pay`: the action that pays. |
| `food:Kitchen` | `orders`: the entity of `food:Order` whose open orders it shows.       |

A kitchen sits only on a screen for a role that signs in. The records of the food pack are on the
[Data](./data#the-food-pack) page.