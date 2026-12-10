---
name: vbf-apps
description: Write, check, edit and explain apps in the Verifiable Build Format (VBF), JSON files ending in .vbf.json built from tested parts of packs such as app and food. Use when someone asks for an app, a digital menu with table orders, a .vbf.json file, or to fix or explain such a file.
license: Apache-2.0
metadata:
  homepage: https://verifiableformats.org/vbf
  version: "0"
---

# Apps in VBF

A VBF file describes an app from large parts that are already tested: screens, texts, buttons, lists, a menu, a cart, a
kitchen. It holds data and expressions, never code. A checker proves it before it runs.

## Rules that are easy to miss

Read these before writing, since a file that breaks one does not run:

- `$schema` is always `"vbf/0"`. Every pack in `uses` has its exact version: `"food@0.1.0"`, never `"food"`.
- Every part has an `id` (lowercase letters, digits and `-`) and a `kind` from a pack in `uses`.
- Exactly one screen has `"start": true`, and it has no `role` that signs in.
- Every part but a screen is in the `children` of exactly one screen. Screens are never children.
- A button's `on` is one action, such as `{ "go": "screen-id" }`, `{ "back": true }`, `{ "save": "Entity", … }` or
  `{ "call": "block.operation" }`, or a `do` list of two to ten of them (see the actions in the format reference). A
  called block is listed in `needs`, and the operation is one of its own; `save` and `remove` need `data`.
- Prices are whole cents: `2890`, never `28.90`. Every item costs more than 0.
- A kitchen sits on a screen whose `role` signs in.
- No field outside the format, anywhere: a mistyped field makes the file invalid.
- Check the file before giving it, and fix every problem the check names.

## The shape of a file

```json
{
  "$schema": "vbf/0",
  "name": "Corner Diner",
  "uses": ["app@0.1.0", "food@0.1.0"],
  "needs": ["orders", "payments"],
  "roles": { "staff": { "login": true } },
  "data": {
    "Item": { "kind": "food:MenuItem", "access": { "read": ["anyone"], "write": ["staff"] } },
    "Table": { "kind": "food:Table", "access": { "read": ["anyone"], "write": ["staff"] } },
    "Order": { "kind": "food:Order", "access": { "read": ["staff"], "write": ["anyone", "staff"] } }
  },
  "records": {
    "Item": [
      {
        "id": "burger", "name": "Burger", "section": "Burgers", "price": 2890, "allergens": ["gluten"],
        "options": [
          {
            "id": "doneness", "name": "Doneness", "required": true, "max": 1,
            "choices": [{ "id": "rare", "name": "Rare", "price": 0 }, { "id": "well-done", "name": "Well done", "price": 0 }]
          }
        ]
      }
    ],
    "Table": [{ "id": "t1", "label": "Table 1" }],
    "Order": []
  },
  "parts": [
    { "id": "menu", "kind": "app:Screen", "title": "Menu", "start": true, "children": ["dishes", "cart"] },
    { "id": "dishes", "kind": "food:Menu", "items": "Item" },
    {
      "id": "cart", "kind": "food:Cart", "orders": "Order", "tables": "Table",
      "pay": { "call": "payments.charge", "with": { "amount": { "expr": "order.total" } } }
    },
    { "id": "kitchen", "kind": "app:Screen", "title": "Kitchen", "role": "staff", "children": ["queue"] },
    { "id": "queue", "kind": "food:Kitchen", "orders": "Order" }
  ]
}
```

Every field, kind and problem code is in [references/format.md](references/format.md).

## Building and changing a file

1. Ask what the person wants built, and for whom. Read a photo of a paper menu into `records` as it is written.
2. Write the file once, then check it: `verify check app.vbf.json --pack vbf/packs/core --packs packs`, with the core
   pack from https://github.com/verifiableformats/vbf and each pack in `uses` from its repository, such as
   https://github.com/verifiableformats/vbf-pack-food, in `packs/`.
3. Fix each problem by its code and place, and check again until it passes.
4. Change a file only by small edits ([JSON Patch](https://www.rfc-editor.org/rfc/rfc6902)), each checked before it is
   kept: "make the burger featured" is one `replace`.
5. Explain the file in plain words, part by part, and never ask the person to read JSON.
