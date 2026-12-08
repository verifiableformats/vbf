# Problems

::: warning Draft
This version may still change before it is published.
:::

A checker tells each problem with a code that does not change, the place in the file as a JSON Pointer, and a sentence.
A code is an id, so that any program can say it in the reader's language. Each code has at least one example that
must fail, in its pack's `examples/fail/`.

When the file or a part does not have the shape of its kind, the checker reports the pack's shape code and stops
there: the other problems are looked for once the shapes are right. Problems of the checking itself, such as a
pack that cannot be found (`verifier.pack`) or a kind no pack declares (`verifier.kind`), have the
[verifier's codes](https://github.com/verifiableformats/verifier/blob/main/docs/specification/v0/report.md).

## core

| Code | The problem |
| ---- | ----------- |
| `core.shape` | The file does not have the shape of the format: no `$schema` or another one, a field not defined, a wrong type, a blank name, a block no contract defines, or an action or expression of the wrong shape. |
| `core.part.duplicate-id` | Another part has the same id. |
| `core.data.kind` | The entity's kind is in none of the packs the file uses. |
| `core.data.role` | The entity gives access to a role the file does not have. |
| `core.record.entity` | These records belong to an entity the file does not declare. |
| `core.record.duplicate-id` | Another record of the same entity has the same id. |
| `core.action.go` | The action goes to a part that does not exist. |
| `core.action.need` | The action calls a block the file does not list in needs. |
| `core.action.operation` | The action calls an operation its block does not have. |
| `core.expression.syntax` | The expression is not valid CEL. |

## app

| Code | The problem |
| ---- | ----------- |
| `app.shape` | A screen, text, button or list does not have the fields of its kind. |
| `app.screen.start` | Exactly one screen must open first. |
| `app.screen.start-public` | The screen that opens first asks for a login. |
| `app.screen.role` | The screen is for a role the file does not have. |
| `app.screen.child` | The screen shows a part that does not exist. |
| `app.screen.child-screen` | The screen shows another screen inside it. |
| `app.part.parent` | The part is not shown by exactly one screen. |
| `app.action.screen` | The action goes to a part that is not a screen. |
| `app.list.source` | The list shows an entity the file does not declare. |

## food

| Code | The problem |
| ---- | ----------- |
| `food.shape` | A menu item, option, table, order, menu, cart or kitchen does not have the fields of its kind, such as a negative price or an unknown status. |
| `food.data.one` | The file has more than one entity of menu items, tables or orders. |
| `food.item.price` | The item has no price. |
| `food.item.allergens` | The item's diet says it is free of something its allergens say it contains. |
| `food.modifier.required-has-choices` | The option is required and offers nothing to choose. |
| `food.modifier.max` | The option allows more picks than it has choices. |
| `food.order.table` | The order is for a table that does not exist. |
| `food.order.item` | An order line is for an item not on the menu. |
| `food.order.choice` | An order line picks a choice its item does not offer. |
| `food.order.choice-max` | An order line picks more choices than the option allows. |
| `food.order.required-choice` | An order line leaves a required option unchosen. |
| `food.order.line-price` | An order line does not charge the item plus the choices it picked, times the quantity. |
| `food.order.total` | The order total is not the sum of its lines. |
| `food.menu.items` | The menu does not show an entity of menu items. |
| `food.cart.orders` | The cart does not keep its orders in an entity of orders. |
| `food.cart.tables` | The cart does not take its tables from an entity of tables. |
| `food.kitchen.orders` | The kitchen does not show an entity of orders. |
| `food.kitchen.staff` | The kitchen is on a screen anyone can open without signing in. |

## country-br

| Code | The problem |
| ---- | ----------- |
| `country-br.shape` | A business or an item's tax data does not have the fields of its kind, such as a CNPJ with punctuation, a state that does not exist or a CFOP of a sale to another state. |
| `country-br.business.one` | A file for a place in Brazil has exactly one entity of kind `country-br:Business`, with one record. |
| `country-br.sale.fiscal` | The file takes payments but does not need the fiscal block, so its sales would have no NFC-e. |
| `country-br.item.tax` | The item is sold with a fiscal document but has no tax data (`country-br:ItemTax`). |
| `country-br.item.tax-unknown` | The tax data is for an item the menu does not have. |
| `country-br.item.icms` | The ICMS situation does not fit the business's tax regime: a CSOSN under Simples Nacional or MEI, a CST otherwise. |
| `country-br.privacy.contact` | The file signs people in or takes payments, but the business names no contact for questions about personal data. |
