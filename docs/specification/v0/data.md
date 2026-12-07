# Data

::: warning Draft
This version may still change before it is published.
:::

A file declares its data as entities. Each entity has a name and one kind; the kind's schema gives the fields of its
records. The runtime keeps the records and checks every write against the same kind and rules.

## Entities

`data` is an object. Each field is an entity: its name is 1 to 40 letters and digits starting with a capital, such as
`Item`, and its value is an object:

| Field    | Required | Meaning                                                                    |
| -------- | -------- | -------------------------------------------------------------------------- |
| `kind`   | yes      | The kind of its records, such as `food:MenuItem`.                          |
| `access` | no       | `read` and `write`: the roles that may read and write its records.         |

An entity without `access` is read and written only by the runtime. In `access`, `anyone` stands for every person,
signed in or not.

## Roles

`roles` is an object. Each field is a role, with an id as its name, and its value is an object:

| Field   | Required | Meaning                                                |
| ------- | -------- | ------------------------------------------------------ |
| `login` | yes      | `true` when a person signs in to have this role.       |
| `says`  | no       | Who has the role, in a few words.                      |

`anyone` is not a role a file declares: it is every person. A screen with a `role` opens only for that role.

## Records

`records` is an object. Each field names an entity of `data`, and its value is the list of records the entity starts
with, such as the items of a menu. Every record has an `id`, unique within its entity, and the fields its kind defines.

Records in the file are what the runtime starts from. Records made later, such as the orders of the day, live in the
runtime, and are checked with the same rules when they are written.

## The food pack

| Kind              | Fields                                                                                  |
| ----------------- | --------------------------------------------------------------------------------------- |
| `food:MenuItem`   | `name`, `section`, `price`, and optionally `description`, `allergens`, `diet`, `options` (each a `food:Modifier`), `featured`, `available`. |
| `food:Modifier`   | `id`, `name`, `required`, `choices` (each an `id`, a `name` and a `price` added to the item), and optionally `max`. |
| `food:Table`      | `label`.                                                                                |
| `food:Order`      | `table`, `status`, `lines` and `total`. Each line has `item`, `quantity`, `choices` (each an `option` and a `choice`), `unit_price` and `total`, and optionally a `note`. |

Prices are whole numbers of cents of the place's currency, so that totals are exact. `status` is one of `placed`,
`preparing`, `ready`, `served`, `paid` and `cancelled`.

A file has at most one entity of each of `food:MenuItem`, `food:Table` and `food:Order`. Sections split a menu.

The pack checks what a person trusts a menu and an order for:

- an item costs something, and its diet agrees with its allergens;
- a required option offers something to choose, and no option allows more picks than it has choices;
- an order is for a table and items that exist, picks only choices its items offer, and picks every required one;
- a line charges the item plus every choice it picked, times the quantity, and the order total is the sum of its lines.

The list of problems is on the [Problems](./problems) page.
