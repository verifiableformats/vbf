# Actions

::: warning Draft
This version may still change before it is published.
:::

An action says what happens when a person acts on a part, such as pressing a button. It is a `core:Action`: one object
with exactly one of these forms.

| Form                                         | What happens                                    |
| -------------------------------------------- | ----------------------------------------------- |
| `{ "go": "menu" }`                           | The person goes to the screen with that id.     |
| `{ "back": true }`                           | The person goes back to the screen they came from. |
| `{ "call": "payments.charge", "with": {…} }` | The runtime calls an operation of a block.      |

An action never holds code. What a part does beyond these forms comes from its kind.

## Go

`go` names a part of the file, and that part is a screen. A screen with a `role` opens only for that role; for anyone
else, the runtime asks them to sign in.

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
