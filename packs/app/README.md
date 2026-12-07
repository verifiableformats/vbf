# app

Screens, texts, buttons and lists: the parts every app is made of. Screens are drawn with the A2UI basic catalog
([Rendering](../../docs/specification/v0/rendering.md)).

Its rules keep an app whole: exactly one screen opens first and asks for no login, every other part sits on exactly one
screen, screens are reached by going to them and never nested, and lists show entities the file declares.

- Specification: [parts](../../docs/specification/v0/parts.md#the-app-pack).
- Problems: the `app.*` codes on [the problems page](../../docs/specification/v0/problems.md).
- Examples: [`examples/cases.json`](examples/cases.json).
