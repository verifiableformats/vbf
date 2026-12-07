# food

Menus, options, tables, orders, a cart and a kitchen, for a place that serves food. Prices are whole cents.

Its rules check what a person trusts a menu and an order for: every item has a price, diets agree with allergens,
required options offer something and are always chosen, and every line charges the item plus the choices it picked.
The last two come from failures seen while testing existing tools on a real menu.

- Specification: [parts](../../docs/specification/v0/parts.md#the-food-pack) and
  [data](../../docs/specification/v0/data.md#the-food-pack).
- Problems: the `food.*` codes on [the problems page](../../docs/specification/v0/problems.md).
- Examples: [`examples/cases.json`](examples/cases.json).
