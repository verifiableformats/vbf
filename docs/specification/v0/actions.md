# Actions

::: warning Draft
This version may still change before it is published.
:::

An action says what happens when a person acts on a part, such as pressing a button. It is a `core:Action`: one object
with exactly one of these forms.

| Form                                                      | What happens                                         |
| --------------------------------------------------------- | ---------------------------------------------------- |
| `{ "go": "edit", "with": {…} }`                           | The person goes to the screen with that id.          |
| `{ "back": true }`                                        | The person goes back to the screen they came from.   |
| `{ "set": "/draft/title", "to": {…} }`                    | A value of the screen's state changes.               |
| `{ "save": "Post", "values": {…}, "record": {…} }`        | A record is written: a new one, or the one named.    |
| `{ "remove": "Post", "record": {…} }`                     | A record is removed.                                 |
| `{ "remove": "Post", "where": {…} }`                      | Every record that matches is removed.                |
| `{ "open": {…} }`                                         | An address opens: a web page, an email, a phone.     |
| `{ "call": "payments.charge", "with": {…} }`              | The runtime calls an operation of a block.           |
| `{ "do": [ … ] }`                                         | Two to ten of the actions above run in order.        |

Every value an action carries, written `{…}` above, is an [expression](./expressions), so that it may come from what
the person typed or chose.

An action never holds code. What a part does beyond these forms comes from its kind.

## Go

`go` names a part of the file, and that part is a screen. A screen with a `role` opens only for that role; for anyone
else, the runtime asks them to sign in. `with` gives values of the next screen's state, by name, such as the record a
form edits.

## Set

`set` is a JSON Pointer into the state of the screen the action is on, and `to` is the new value. The interface pack
that gives screens a state says which names a screen has; the `app` pack refuses a pointer to a name the screen does
not declare.

```json
{ "set": "/draft/status", "to": { "expr": "'review'" } }
```

## Save and remove

`save` names an entity of the file and writes the fields in `values`. With `record`, the id of a record, it changes that
record; without it, it adds a new one. A value that is `null` or an empty text leaves its field out: a new record does
not get it, and a record being changed loses it, so a form can save a field the person left empty. `remove` names an
entity and the `record` to remove, or instead `where`, an expression that reads each record of the entity as `item`:
every record for which it is true is removed, such as the lines of a cart once it is paid. Both go through the `data`
block, so the file MUST list `data` in `needs`. The data block refuses what the person's role may not write, and a
record that does not match its kind.

```json
{ "save": "Post", "record": { "expr": "state.post" }, "values": { "status": { "expr": "'published'" } } }
```

## Open

`open` is the address to open: a web page, an email or a phone number. The runtime opens it outside the app, after
the person sees where it goes.

```json
{ "open": { "expr": "item.link" } }
```

## Call

`call` is `block.operation`, such as `payments.charge`. The block MUST be one the file lists in `needs`, so that the
runtime provides it before the file runs, and the operation MUST be an `operationId` of the block's
[contract](./file#blocks).

`with` holds the operation's parameters and the fields of its JSON request body, by name, each an
[expression](./expressions). A contract never gives a parameter and a body field the same name. The runtime works the
values out when the action happens and sends them; it refuses a request that does not match the contract.

```json
{ "call": "payments.charge", "with": { "amount": { "expr": "order.total" } } }
```

## Do

`do` runs two to ten actions in order, and stops at the first that fails, such as a save the data block refuses. A
sequence never holds another sequence, so what a tap does stays one short list.

```json
{ "do": [{ "save": "Post", "values": { "title": { "expr": "state.title" } } }, { "back": true }] }
```
