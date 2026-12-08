# Your first app

This guide builds a screen that says hello, then checks it.

## 1. Write the file

Save this as `hello.vbf.json`:

```json
{
  "$schema": "vbf/0",
  "name": "Hello",
  "uses": ["app@0.1.0"],
  "parts": [
    { "id": "home", "kind": "app:Screen", "title": "Hello", "start": true, "children": ["hello"] },
    { "id": "hello", "kind": "app:Text", "text": "Hello, world." }
  ]
}
```

- `uses` pins the `app` pack, which brings screens, texts, buttons and lists.
- `parts` lists what is built. The screen opens first and shows the text.

## 2. Check it

Check the file with the [verifier](https://github.com/verifiableformats/verifier). It needs the core pack, from the
VBF repository, and a folder holding the app pack:

```sh
git clone --depth 1 https://github.com/verifiableformats/vbf
git clone --depth 1 https://github.com/verifiableformats/vbf-pack-app packs/app
verify check hello.vbf.json --pack vbf/packs/core --packs packs
```

It ends with 0 when the file passes. Otherwise it lists each problem with its code, its place and a sentence.

## 3. Make a mistake on purpose

Remove `"start": true` and check again. The verifier refuses the file with `app.screen.start`: exactly one screen must
open first. Put it back and the file passes again.

## Next

A full restaurant menu, with options, tables, orders and a kitchen, is in
[`examples/restaurant-menu.vbf.json`](https://github.com/verifiableformats/vbf/blob/main/examples/restaurant-menu.vbf.json).
