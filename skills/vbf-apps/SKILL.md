---
name: vbf-apps
description: Write, check, edit and explain apps in the Verifiable Build Format (VBF), JSON files ending in .vbf.json built from tested parts of packs such as app and food, with a professional look by default or the look the person wants, in CSS. Use when someone asks for an app, a digital menu with table orders, a .vbf.json file, a change to how an app looks, an app like a screen they show, a website made of such screens, or to fix or explain such a file.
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
- A file has at most one `app:Design` part, and it sits in no screen. A `style` that names a style (`"title"`) names
  one of the design's `styles`.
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

## How it looks

A file without a design already looks finished. A person who asks for an app wants a professional result without
knowing any of this, so follow [references/design.md](references/design.md): tune the default look through its
tokens, turn a picture the person sends into a design, and look at the app before giving it.

The look is CSS, written as JSON: property names in camelCase (`backgroundColor`, `borderRadius`), CSS values, and a
number for pixels. Any part takes a `style`; the `app:Design` part holds what the whole app shares.

```json
{
  "id": "look",
  "kind": "app:Design",
  "fonts": [{ "family": "Fraunces", "src": "https://fonts.googleapis.com/css2?family=Fraunces:wght@700" }],
  "variables": {
    "--ink": "#10261d", "--ground": "#f3efe4", "--leaf": "#0b5d3b",
    "@media (prefers-color-scheme: dark)": { "--ink": "#eef3ee", "--ground": "#0d1a14", "--leaf": "#5fd39a" }
  },
  "app": { "backgroundColor": "var(--ground)", "color": "var(--ink)", "accentColor": "var(--leaf)" },
  "kinds": {
    "app:Button": {
      "backgroundColor": "var(--leaf)", "color": "var(--ground)", "border": "none", "borderRadius": 999,
      "padding": "12px 20px", "transition": "transform 160ms ease", ":active": { "transform": "scale(0.97)" }
    }
  },
  "styles": { "title": { "fontFamily": "Fraunces, serif", "fontSize": 40, "fontWeight": 700 } },
  "keyframes": { "rise": { "from": { "opacity": 0, "translate": "0 8px" }, "to": { "opacity": 1, "translate": "0 0" } } }
}
```

A part then says what it uses: `"style": "title"`, its own declarations `"style": { "gap": 16 }`, or both in order,
`"style": ["card", { "gap": 16 }]`. Its own come last and win.

- Turn the person's taste into variables first (colors, radius, type), then the style of each kind, then named styles
  for what repeats. Give dark mode its own values under `@media (prefers-color-scheme: dark)`.
- States go inside a style: `:hover`, `:active`, `:focus-visible`, `:disabled`, `:checked`. Conditions too:
  `@media (min-width: 720px)`, `(prefers-reduced-motion: reduce)`, `(orientation: landscape)`, `(hover: hover)`.
- Keep text readable: at least 4.5 to 1 between a text and what is behind it, in light and in dark. Keep targets at
  least 44 pixels and words at least 12.
- Draw a list of records as cards: a `template` part per record, which reads the record as `item`, and a grid `style`
  on the list.
- There are no selectors, and no value loads an address: no `url()`, `image-set()` or `@import`. Images are
  `app:Image` parts; fonts are the design's `fonts`, each an https font file or a Google Fonts `css2` address.

## Sites

A site is the same file with an address on every screen: `"path": "/"` for the screen that opens first, `"/about"`,
and `"/404"` for the page shown at an address the site lacks. Add `"site@0.1.0"` to `uses`. Each screen gets the
`description` and `image` that search results and shared links show, and the design gets the site's `icon`, the
`language` its words are written in (`"pt-BR"`) and the `currency` of its prices. A site shows words, pictures,
buttons, cards, rows, columns, icons, video and audio; buttons `go` to a screen or `open` an address, since a page keeps
no data. Publish it with `vbf publish site.vbf.json public/ --address https://example.org` from
https://github.com/verifiableformats/vbf-rust, and look at the pages in a browser before giving them.

## Building and changing a file

1. Ask what the person wants built, and for whom. Read a photo of a paper menu into `records` as it is written.
2. Write the file once, then check it: `verify check app.vbf.json --pack vbf/packs/core --packs packs`, with the core
   pack from https://github.com/verifiableformats/vbf and each pack in `uses` from its repository, such as
   https://github.com/verifiableformats/vbf-pack-food, in `packs/`.
3. Fix each problem by its code and place, and check again until it passes.
4. Change a file only by small edits ([JSON Patch](https://www.rfc-editor.org/rfc/rfc6902)), each checked before it is
   kept: "make the burger featured" is one `replace`.
5. Look at it before giving it: take pictures on a phone and a desktop, in light and dark, fix what the report and the
   pictures show, and compare it with the person's picture when there is one
   ([references/design.md](references/design.md)).
6. Show the app running rather than describing it: open it in the web runtime of
   https://github.com/verifiableformats/vbf-typescript with `?file=<address of the file>`.
7. Explain the file in plain words, part by part, and never ask the person to read JSON. When they ask for a different
   look, change the design or a part's `style`, check, and show it again.
