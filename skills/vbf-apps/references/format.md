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
| `data`    | no       | `{ "Item": { "kind": "food:MenuItem", "access": { "read": [...], "write": [...] } } }` |
| `records` | no       | `{ "Item": [ { "id": "burger", … } ] }`: records each entity starts with. |
| `parts`   | yes      | 1 to 1000 parts, each `{ "id", "kind", … }`.                           |

Ids: 1 to 40 of `a`-`z`, `0`-`9` and `-`. Entity names: a capital, then letters and digits.

## Actions and expressions

- Action: `{ "go": "screen-id" }`, `{ "back": true }` or `{ "call": "block.operation", "with": { "name": <expression> } }`.
- Expression: `{ "expr": "order.total" }`, in CEL. A `food:Cart` gives `order`.

## app

| Kind         | Required                      | Optional                |
| ------------ | ----------------------------- | ----------------------- |
| `app:Screen` | `title`, `children`           | `start`, `role`         |
| `app:Text`   | `text`                        |                         |
| `app:Button` | `label` (up to 40), `on`      |                         |
| `app:List`   | `source` (entity), `show` (1 to 4 field names) | `on_select` |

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
