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
runtime provides it before the file runs. Each block's contract lists its operations and what they take.

`with` is an object of the values the operation takes, each an [expression](./expressions):

```json
{ "call": "payments.charge", "with": { "amount": { "expr": "order.total" } } }
```
