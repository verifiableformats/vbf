# Data

::: warning Draft
This version may still change before it is published.
:::

A file declares its data as entities. Each entity has a name and either one kind, whose schema and rules come from a
pack, or its own fields. The runtime keeps the records and checks every write against the same kind, fields and rules.

## Entities

`data` is an object. Each field is an entity: its name is 1 to 40 letters and digits starting with a capital, such as
`Item`, and its value is an object:

| Field    | Required          | Meaning                                                                    |
| -------- | ----------------- | -------------------------------------------------------------------------- |
| `kind`   | `kind` or `fields` | The kind of its records, such as `food:MenuItem`.                         |
| `fields` | `kind` or `fields` | The fields of its records, when no pack's kind describes them.            |
| `links`  | no                | Fields that hold the id of a record of another entity. See [Links](#links). |
| `labels` | no                | Words a person reads for the values of a field. See [Labels](#labels).     |
| `access` | no                | `read` and `write`: the roles that may read and write its records.         |

An entity without `access` is read and written only by the runtime. In `access`, `anyone` stands for every person,
signed in or not.

## Own fields

A kind brings the rules of its area, so an entity SHOULD use one when a pack has it. When none does, such as a person's
reading list, the entity declares its fields. Each is named like a state value, never `id`, and is an object:

| Field      | Required | Meaning                                                                   |
| ---------- | -------- | ------------------------------------------------------------------------- |
| `type`     | yes      | A JSON Schema type: `string`, `number`, `integer`, `boolean`, `array` or `object`. |
| `format`   | no       | For a string: `date`, `date-time`, `time`, `uri` or `email`.              |
| `values`   | no       | The only values it may take.                                              |
| `required` | no       | `true` when every record has it.                                          |
| `says`     | no       | What it is, in a few words.                                               |

```json
{
  "Book": {
    "fields": {
      "title": { "type": "string", "required": true },
      "status": { "type": "string", "values": ["to-read", "reading", "read"], "required": true },
      "finished": { "type": "string", "format": "date" }
    }
  }
}
```

A checker refuses a record with a field the entity does not declare, without a required one, or with a value its field
does not allow. The runtime also checks the type and the format of every value it writes.

## Links

A field can hold the id of a record of another entity, such as the shelf a book is on. `links` names those fields, each
with the entity it points to:

```json
{
  "Book": {
    "kind": "library:Book",
    "links": { "shelf": "Shelf" }
  }
}
```

A checker refuses a link to an entity the file does not declare, and a record in the file that links to a record that
is not in the file. The runtime refuses to write a link to a record it does not have. A part that shows a linked field
shows the record it points to by its `name`, else its `title`, else its `label`, and its id only when it has none.

## Labels

A field can take a few values that are short codes, such as `to-read`. `labels` gives the words a person reads for each:

```json
{
  "Book": {
    "kind": "library:Book",
    "labels": { "status": { "to-read": "To read", "reading": "Reading", "read": "Read" } }
  }
}
```

Every part that shows the field, and every choice of its value, uses these words. A value without a label is shown as
it is.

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
