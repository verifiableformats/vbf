# VBF 0 at a glance

The specification is at https://verifiableformats.org/vbf/specification/v0/. This page lists every field an agent
writes with the official packs `core`, `app` and `food`.

## The file

| Field     | Required | Value                                                                  |
| --------- | -------- | ---------------------------------------------------------------------- |
| `$schema` | yes      | `"vbf/0"`                                                              |
| `name`    | yes      | What is built, 1 to 200 characters.                                    |
| `uses`    | no       | `["app@0.1.0", "food@0.1.0"]`: packs with exact versions.              |
| `needs`   | no       | Blocks: `auth`, `data`, `orders`, `payments`, `fiscal`.                |
| `roles`   | no       | `{ "staff": { "login": true, "says": "…" } }`. `anyone` is reserved.   |
| `data`    | no       | `{ "Item": { "kind": "food:MenuItem", "access": { "read": [...], "write": [...] } } }`, or `"fields"` instead of `"kind"` |
| `records` | no       | `{ "Item": [ { "id": "burger", … } ] }`: records each entity starts with. |
| `parts`   | yes      | 1 to 1000 parts, each `{ "id", "kind", … }`.                           |

Ids: 1 to 40 of `a`-`z`, `0`-`9` and `-`. Entity names: a capital, then letters and digits.

Use a pack's kind when one fits. Otherwise an entity declares `fields`: `{ "title": { "type": "string", "required": true },
"status": { "type": "string", "values": ["draft", "done"] }, "due": { "type": "string", "format": "date" } }`. Field
names are lowercase, never `id`; records have only declared fields, every required one, and only allowed values.

## Actions and expressions

- Action, one of:
  - `{ "go": "screen-id", "with": { "name": <expression> } }` (`with` is optional)
  - `{ "back": true }`
  - `{ "set": "/name", "to": <expression> }`: a value of the screen's state
  - `{ "save": "Entity", "values": { "field": <expression> }, "record": <expression> }` (`record` only to change one)
  - `{ "remove": "Entity", "record": <expression> }`
  - `{ "remove": "Entity", "where": <expression> }`: every record for which it is true, each read as `item`
  - `{ "open": <expression> }`: a web page, email or phone
  - `{ "call": "block.operation", "with": { "name": <expression> } }`
  - `{ "do": [<action>, …] }`: 2 to 10 of the above, in order, never another `do`
- `save` and `remove` need `"data"` in `needs`.
- Expression: `{ "expr": "order.total" }`, in CEL. Every expression reads `records` and `user`; a `food:Cart` gives
  `order`.

## Blocks and their operations

`with` holds the operation's parameters and the fields of its request, by name; the required ones are in bold.

| Call              | `with`                                | What it does |
| ----------------- | ------------------------------------- | ------------ |
| `auth.sign_in`    | **`role`**                            | Start signing a person in for a role. |
| `auth.sign_out`   |                                       | End the person's session. |
| `auth.me`         |                                       | Who is signed in. |
| `data.list`       | **`entity`**                          | The records of an entity the person may read. |
| `data.create`     | **`entity`**, **`record`**            | Make a record. |
| `data.get`        | **`entity`**, **`id`**                | One record. |
| `data.update`     | **`entity`**, **`id`**, **`changes`** | Change a record with the operations of a JSON Patch (RFC 6902). |
| `data.delete`     | **`entity`**, **`id`**                | Remove a record. |
| `orders.place`    | **`table`**, **`lines`**              | Place an order for a table. |
| `orders.list`     | `table`, `status`                     | The orders the person may read, oldest first. |
| `orders.get`      | **`order`**                           | One order. |
| `orders.advance`  | **`order`**, **`status`**             | Move an order to its next status in the kitchen. |
| `orders.cancel`   | **`order`**, **`reason`**             | Cancel an order that is not paid. |
| `payments.charge` | **`amount`**, `order`, `method`       | Charge an amount, and an order when one is given. |
| `payments.get`    | **`charge`**                          | One charge and its status. |
| `payments.refund` | **`charge`**, `amount`                | Give back all or part of a paid charge. |
| `fiscal.issue`    | **`order`**, `buyer`                  | Issue the fiscal document of a paid order. |
| `fiscal.get`      | **`document`**                        | One document and its status. |
| `fiscal.cancel`   | **`document`**, **`reason`**          | Cancel an issued document, within the time the country allows. |

## app

| Kind            | Required                                       | Optional                                         |
| --------------- | ---------------------------------------------- | ------------------------------------------------ |
| `app:Screen`    | `title`, `children`                            | `start`, `role`, `state`, `hide_title`, `path`, `description`, `image` |
| `app:Text`      | `text` or `value` (expression)                 | `visible`                                        |
| `app:Image`     | `src` (expression), `alt`                      | `visible`                                        |
| `app:Button`    | `label` (up to 40) or `value` (expression), `on` | `icon`, `label_hidden` (needs `icon`), `variant` (`primary`, `secondary`, `plain`), `enabled`, `visible` |
| `app:List`      | `source` (entity), and `show` (1 to 4 field names) or `template` (a part) | `filter`, `sort`, `limit`, `empty`, `on_select` (reads `item`), `visible` |
| `app:TextField` | `label`, `bind`                                | `input` (`text`, `long`, `number`), `placeholder`, `label_hidden`, `check`, `enabled`, `visible` |
| `app:Choice`    | `label`, `bind`, and `options` or `source` + `show` | `multiple`, `check`, `enabled`, `visible`   |
| `app:DateField` | `label`, `bind`                                | `time`, `check`, `enabled`, `visible`            |
| `app:CheckBox`  | `label`, `bind`                                | `enabled`, `visible`                             |
| `app:Row`, `app:Column`, `app:Card` | `children`                 | `visible`                                        |
| `app:Tabs`      | `tabs`: 2 to 8 of `{ "title", "child" }`       | `visible`                                        |
| `app:Icon`      | `name` (an icon of the set, in camelCase, or `{ "path" }`) | `label`, `visible`                   |
| `app:Divider`   |                                                | `axis` (`horizontal`, `vertical`), `visible`     |
| `app:Slider`    | `label`, `bind`, `max`                         | `min`, `steps`, `enabled`, `visible`             |
| `app:Modal`     | `label` (of the button that opens it), `children` | `visible`                                     |
| `app:Video`     | `src` (expression)                             | `poster` (expression), `visible`                 |
| `app:Audio`     | `src` (expression), `description`              | `visible`                                        |
| `app:Design`    |                                                | `fonts`, `variables`, `app`, `kinds`, `styles`, `keyframes`, `icon`, `language`, `currency` |

- `state`: `{ "name": { "type": "string", "start": "" } }`, types from JSON Schema. Expressions read it as `state.name`.
- `bind` and `set` are JSON Pointers into the state of the part's screen: `"/name"`. Declare the name first.
- `check`: `[{ "must": { "expr": "size(state.name) > 0" }, "says": "Write a name." }]`.
- A part sits in exactly one screen or container; containers never hold screens. The design sits in none.
- A list's `template` is a part, often an `app:Card`, drawn once per record; it and the parts inside it read the record
  as `item`, so `{ "value": { "expr": "item.name" } }` shows its name and a button's action acts on that record. The
  template sits in the list only. `filter` keeps a record while it is true, such as
  `item.name.contains(state.search)`; `sort` is `{ "by": "price", "order": "descending" }`; `limit` is 1 to 500;
  `empty` is the words shown while no record is left.
- An entry of a style list may hold only while an expression is true: `{ "when": { "expr": "state.picked == item.id" },
  "style": { "outline": "2px solid currentColor" } }`; its `style` is a name or declarations.
- Expressions add up a list with `sum(list)`: `sum(records.Line.map(l, l.total))`.
- Keep prices as whole cents and show them with `money(cents)`, which writes them as the person's place does:
  `{ "value": { "expr": "money(item.price)" } }` shows `R$ 89,90` in Brazil and `$89.90` in the US.
- A button's words may be computed, such as a cart's count:
  `{ "value": { "expr": "'Cart (' + string(size(records.Line)) + ')'" }, "icon": "shoppingCart" }`. With
  `"label_hidden": true` it shows the icon alone and its words are read aloud, as for a heart that saves.
- An icon the set lacks is SVG path data in a box of 24 by 24: `{ "path": "M6 7h12l-1 13H7L6 7z" }`, commands and
  numbers only, drawn in the color of the words around it.
- Every part but the design takes `style`: a name from the design's `styles`, CSS declarations in camelCase, or a list
  of both. A number is pixels. Inside a style, `:hover`, `:active`, `:focus-visible`, `:disabled` and `:checked`
  hold declarations for a state, and `@media (…)` for the screen's width or height, `prefers-color-scheme`,
  `prefers-reduced-motion: reduce`, `orientation` and `hover`. `--name` sets a variable, read as `var(--name)`.
- `fonts`: up to 8 of `{ "family", "src" }`, plus `weight` and `style`; `src` is an https font file or a Google Fonts
  `css2` address. `keyframes`: `{ "name": { "from": {…}, "50%": {…}, "to": {…} } }`, used by `animation`.

## food

| Kind            | Required                                   | Optional                                               |
| --------------- | ------------------------------------------ | ------------------------------------------------------ |
| `food:MenuItem` | `id`, `name`, `section`, `price` (cents)   | `description`, `allergens`, `diet`, `options`, `featured`, `available` |
| `food:Modifier` | `id`, `name`, `required`, `choices` (`id`, `name`, `price`) | `max`                                 |
| `food:Table`    | `id`, `label`                              |                                                        |
| `food:Order`    | `id`, `table`, `status`, `lines`, `total`  |                                                        |
| `food:Menu`     | `items` (entity of `food:MenuItem`)        |                                                        |
| `food:Cart`     | `orders`, `tables`, `pay` (action)         |                                                        |
| `food:Kitchen`  | `orders` (entity of `food:Order`)          |                                                        |

- `allergens`: `gluten`, `crustaceans`, `egg`, `fish`, `peanut`, `soy`, `lactose`, `tree-nuts`, `celery`, `mustard`,
  `sesame`, `sulphites`, `lupin`, `molluscs`.
- `diet`: `vegan`, `vegetarian`, `gluten-free`, `lactose-free`. It must agree with `allergens`.
- `status`: `placed`, `preparing`, `ready`, `served`, `paid`, `cancelled`.
- An order line: `item`, `quantity` (1 to 99), `choices` (`option`, `choice`), `unit_price`, `total`, and an optional
  `note`. `unit_price` is the item's price plus every choice picked; `total` is `unit_price` times `quantity`.

## Problems

Each problem has a code, such as `food.order.line-price`, a place and a sentence. The full list is at
https://verifiableformats.org/vbf/specification/v0/problems.
