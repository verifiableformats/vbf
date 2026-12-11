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
| `app:Screen`   | A surface, its title as a heading unless `hide_title`, and a `Column` of its children. |
| `app:Text`     | `Text`, its words escaped so that they show as written.                              |
| `app:Button`   | `Button` with a `Text` label, or with a `Row` of an `Icon` and the `Text` when it has an `icon`; with `label_hidden`, the `Icon` alone, the words its accessibility label. A2UI's `primary` variant for a `primary` button and `borderless` for a `plain` one. Pressing it sends an event the runtime turns into the action. |
| `app:List`     | `List` over the records the runtime keeps (`filter`, `sort`, `limit`), each row a `Card` with the fields of `show`, or the `template` part drawn for the record. With `empty`, a `Column` holds the list and a `Text` of those words, shown while no record is left. |
| `app:TextField` | `TextField` with its `placeholder`; a `label_hidden` field keeps its label for assistive technology only. |
| `app:Icon`, `app:Divider`, `app:Slider` | `Icon` (a drawn icon's `path` as its `svgPath`), `Divider` and `Slider`. |
| `app:Video`, `app:Audio` | `Video` and `AudioPlayer`.                                                  |
| `app:Modal`    | `Modal`, its trigger a `Button` with the modal's `label` and its content a `Column` of its children. |
| `food:Menu`    | One heading and one `List` per section; each item a `Card` with its name, description, allergens and price. Choosing an item opens a surface with one `ChoicePicker` per option. |
| `food:Cart`    | The lines of the table's order, its total and a `Button` for `pay`.                   |
| `food:Kitchen` | A `List` of open orders, oldest first, each with a `Button` that moves it to its next status. |

The basic catalog has no heading variant of `Text`; a renderer writes headings in its markdown.

A part shown on a condition (`visible`) sits in a `Column` that holds only it, marked with the extension
`vbf_visible`; a renderer lays that column out as if it were not there, so a hidden part leaves no gap.

### Records drawn with a template

A list with a `template` draws that part, and the parts inside it, once for each record. The components are made once,
from the first record, and repeated by the `List` over the rows at `/parts/<list id>/rows`, each row holding the
record's `id` and what its parts show under `parts`. The paths of those components are relative to the row, as A2UI
reads paths inside a template, and every event from inside a row carries the row's `record`, so the runtime acts on
the record of the row that was pressed.

## Ids and events

A renderer derives every id from the file, so that the same file always gives the same surfaces:

| What           | Id                                                                                      |
| -------------- | --------------------------------------------------------------------------------------- |
| Surface        | The screen's id. The surface of a menu item is `<menu id>.item`.                        |
| Component      | `p_` and the part's id with `-` written `_`, such as `p_to_menu`. A part drawn with several components starts the others with the same id and a suffix, such as `p_tablesRow`. |
| Event          | The part's id, and for a part with several events, the part's id, a dot and what happened. |

Component ids are identifiers ([Unicode UAX #31](https://www.unicode.org/reports/tr31/)), as A2UI renderers require.
The events of the official kinds are:

| Kind           | Event             | Context                                                  |
| -------------- | ----------------- | -------------------------------------------------------- |
| `app:Button`   | `<id>`            | None, or `record` for a button inside a list's `template`: the record of its row. The runtime runs the button's `on`. |
| `app:List`     | `<id>`            | `record`: the id of the chosen record, for `on_select`.  |
| `food:Menu`    | `<id>`            | `item`: the chosen item, to open its surface.            |
| `food:Menu`    | `<id>.add`        | `item` and `choices`, one list of choice ids per option. |
| `food:Menu`    | `<id>.close`      | None. The item's surface closes.                         |
| `food:Cart`    | `<id>`            | `table`, when the cart is for a table. The runtime runs the cart's `pay` on its order. |
| `food:Kitchen` | `<id>`            | `order` and `status`, the order's next status.           |

The runtime checks every event against the file before acting on it: an event that names no part, or a choice the item
does not have, is refused.

## Style

A file says how it looks in CSS ([the app pack](./parts#the-app-pack)), and that look reaches the screen through the
extensions A2UI 1.0 leaves to renderers, so a renderer that does not know them still draws every part:

- The surface's `metadata.extensions.vbf_design` holds the design: its `variables`, the style of the `app`, its named
  `styles`, its `keyframes` and its `fonts`. The style of each kind of part is in `styles` too, named by the kind,
  such as `app:Button`, a name no style of the file can have.
- A component's `@metadata.extensions.vbf_style` is the list of styles it uses, in order: the style of its kind when the
  design has one, then the part's own `style`, its names and declarations as the file writes them.

The style goes on the component that draws the part, and a part drawn with several components passes it on to the rest
as CSS does, by inheritance. The button that opens an `app:Modal` takes the style of `app:Button`. The `app` style goes
on the surface. Declarations later in the list win, a state applies while it holds, and a media condition while the
screen meets it. A style that holds only `when` an expression is true keeps its `style`, and its `when` becomes a
binding to `/parts/<id>/when/<n>`, a value the runtime keeps true or false; a renderer applies the style while it is
true. A number is in pixels where the property takes a length, as in React. A renderer MAY leave out a property it
cannot draw, and says which in what it declares it draws; it never reads a value as an address.

## The default look

A file without a design still looks finished: a renderer draws it with a calm default look, so a person who asks for an
app and says nothing of its look still gets one that reads as a product. The look is made of a few tokens, and a design
changes any of them by setting a variable of the same name, such as `--vbf-accent`, which retunes every part at once.

| Token           | What it sets                                      | Light     | Dark      |
| --------------- | ------------------------------------------------- | --------- | --------- |
| `--vbf-ground`  | The screen behind everything.                     | `#f7f7f4` | `#111214` |
| `--vbf-surface` | Cards, fields and other raised parts.             | `#ffffff` | `#1b1c1f` |
| `--vbf-ink`     | Words.                                            | `#1d1d1f` | `#f2f2f3` |
| `--vbf-muted`   | Secondary words: labels, captions, empty lists.   | `#6b6b70` | `#a3a3aa` |
| `--vbf-line`    | Borders and dividers.                             | `#e6e5df` | `#2f3034` |
| `--vbf-accent`  | Primary buttons, chosen values and focus rings.   | `#2f54eb` | `#8ea3ff` |
| `--vbf-on-accent` | Words on the accent.                            | `#ffffff` | `#0d1124` |
| `--vbf-radius`  | The corners of cards; buttons and fields take 70% of it. | `14px` |        |
| `--vbf-space`   | The unit of every gap and padding.                | `16px`    |           |
| `--vbf-font`    | The font: the system's own sans-serif.            |           |           |
| `--vbf-title-font` | The font of screen titles; `--vbf-font` when not set. |    |           |
| `--vbf-shadow`  | The shadow under a card.                          | soft, two layers |    |

A value left blank in the dark column is the same as in the light one. A renderer follows the person's light or dark
setting, gives every pressable part a visible focus ring, and draws targets of at least 44 by 44 points. A renderer that
is not on the web keeps the same tokens with its platform's nearest values.

## What a renderer keeps

- Every surface it makes MUST pass the JSON Schemas of A2UI 1.0 and the basic catalog.
- Events from the screen are turned into the part's action; a renderer runs nothing else.
- Data on a screen comes from the runtime, through A2UI's data model, never from code in the file.

## Export

A file may also be exported as code a developer then owns, such as an Expo project. Export goes one way: the exported
code is no longer a VBF file, and changes to it do not come back.
