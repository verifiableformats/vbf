# Rendering

::: warning Draft
This version may still change before it is published.
:::

A renderer turns a file into something a person uses. The first target is screens, drawn with
[A2UI](https://a2ui.org) 1.0 and its basic catalog, so the same file shows on the web, in native apps and inside
assistants. A file never names A2UI components: the renderer chooses them from the kinds, so the screen layer can
change without changing any file.

## Screens

Each `app:Screen` becomes one A2UI surface on the basic catalog. Its parts become components, in the order of
`children`, inside one column:

| Kind           | A2UI components                                                                       |
| -------------- | ------------------------------------------------------------------------------------- |
| `app:Screen`   | A surface, its title as a heading, and a `Column` of its children.                   |
| `app:Text`     | `Text`.                                                                               |
| `app:Button`   | `Button` with a `Text` label. Pressing it sends an event the runtime turns into the action. |
| `app:List`     | `List` over the entity's records, each row a `Card` with the fields of `show`.        |
| `food:Menu`    | One heading and one `List` per section; each item a `Card` with its name, description, allergens and price. Choosing an item opens a surface with one `ChoicePicker` per option. |
| `food:Cart`    | The lines of the table's order, its total and a `Button` for `pay`.                   |
| `food:Kitchen` | A `List` of open orders, oldest first, each with a `Button` that moves it to its next status. |

The basic catalog has no heading variant of `Text`; a renderer writes headings in its markdown.

## What a renderer keeps

- Every surface it makes MUST pass the JSON Schemas of A2UI 1.0 and the basic catalog.
- Events from the screen are turned into the part's action; a renderer runs nothing else.
- Data on a screen comes from the runtime, through A2UI's data model, never from code in the file.

## Export

A file may also be exported as code a developer then owns, such as an Expo project. Export goes one way: the exported
code is no longer a VBF file, and changes to it do not come back.
