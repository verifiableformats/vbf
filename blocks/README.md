# Blocks

A block is a service the runtime provides to a file, such as taking orders or charging a payment. Each block has an
open contract here, in [OpenAPI 3.1](https://spec.openapis.org/oas/v3.1.1), so that any runtime can provide it and
any checker can know what a file may call.

| Block                                      | What it does                                                         | Operations                                |
| ------------------------------------------ | -------------------------------------------------------------------- | ----------------------------------------- |
| [`auth`](auth.openapi.json)                | Signs people in and out, and says who is signed in with which roles. | `sign_in`, `sign_out`, `me`               |
| [`data`](data.openapi.json)                | Keeps the records of the file's entities, checking every write.      | `list`, `create`, `get`, `update`, `delete` |
| [`orders`](orders.openapi.json)            | Takes table orders, prices them from the menu, moves them through the kitchen. | `place`, `list`, `get`, `advance`, `cancel` |
| [`payments`](payments.openapi.json)        | Charges people through the place's payment provider, and refunds them. | `charge`, `get`, `refund`               |
| [`fiscal`](fiscal.openapi.json)            | Issues the fiscal document a sale needs in the place's country.      | `issue`, `get`, `cancel`                  |

## How a file uses a block

A file lists the blocks it needs in `needs`, and an action calls one operation as `block.operationId`:

```json
{ "call": "payments.charge", "with": { "amount": { "expr": "order.total" } } }
```

The fields of `with` are the operation's parameters and the fields of its request body, by name, each an expression the
runtime works out when the action happens. The core pack refuses a call to an operation no contract has
(`core.action.operation`).

## What every contract keeps

- Requests and responses are JSON, and a request body is an object whose fields share no name with a parameter.
  Errors are [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) problem details.
- Every operation needs a session, sent as a bearer token, except signing in.
- Prices and amounts are whole cents of the place's currency. A runtime prices orders from its own records and never
  takes a price from the person's device.
- Card numbers and similar secrets never pass through the runtime: the payment provider takes them.

The contracts are version `0.1.0` and change with VBF 0. `npm test` checks that each one is valid OpenAPI 3.1, that
the blocks are the ones `needs` allows, and that every call in the examples and the skill names an operation and sends
what it takes.
