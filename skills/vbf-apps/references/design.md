# Design guide

How to give an app a look that reads as a finished product, from nothing or from a picture the person sends.

## Start from the default look

A file without a design is already finished: a calm ground, white cards, one blue accent, the system font, soft
shadows, 44-pixel targets, light and dark. When the person says nothing about the look, keep it, and change only what
makes the app theirs, through the tokens the renderer reads:

| Token             | What it sets                                     |
| ----------------- | ------------------------------------------------ |
| `--vbf-ground`    | The screen behind everything.                    |
| `--vbf-surface`   | Cards, fields and other raised parts.            |
| `--vbf-ink`       | Words.                                           |
| `--vbf-muted`     | Secondary words: labels, captions, empty lists.  |
| `--vbf-line`      | Borders and dividers.                            |
| `--vbf-accent`    | Primary buttons, chosen values and focus rings.  |
| `--vbf-on-accent` | Words on the accent.                             |
| `--vbf-radius`    | Corners of cards; buttons and fields take 70%.   |
| `--vbf-space`     | The unit of every gap and padding (16).          |
| `--vbf-font`      | The font.                                        |
| `--vbf-title-font` | The font of screen titles, when it differs.    |
| `--vbf-shadow`    | The shadow under a card.                         |

```json
{
  "id": "look", "kind": "app:Design",
  "fonts": [{ "family": "DM Sans", "src": "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700" }],
  "variables": {
    "--vbf-accent": "#b4532a", "--vbf-font": "'DM Sans', system-ui, sans-serif", "--vbf-radius": "10px",
    "@media (prefers-color-scheme: dark)": { "--vbf-accent": "#f0a27c" }
  }
}
```

Setting tokens keeps every part in tune; styling each part by hand is where amateur looks come from. Reach for `kinds`,
named `styles` and a part's own `style` only for what the tokens cannot say.

## Starting designs

When the person names a kind of business or a mood, start from one of these designs in
[../assets/designs/](../assets/designs/), each a whole `app:Design` part with light and dark values, checked for
contrast, targets and type sizes. Copy it into the file, then set `--vbf-accent` to the person's brand color, if they
have one, in light and in dark.

| Design      | For                                               | Feel                                            |
| ----------- | ------------------------------------------------- | ----------------------------------------------- |
| (none)      | Anything, when nothing is said about the look     | Calm and neutral, one blue accent, system font. |
| `warm`      | Home and decor shops, crafts, cafés, bakeries     | Cream and terracotta, a serif for titles.       |
| `fresh`     | Restaurants, groceries, health, gardens           | Light green ground, a deep green accent.        |
| `bold`      | Sport, tech, events, launches                     | White and near black, a red accent, sharp.      |
| `editorial` | Services, consulting, law, portfolios, writing    | Paper and navy, a serif for titles, no shadows. |
| `playful`   | Children, classes, parties, games                 | Soft violet, round type, very round corners.    |

## What makes it look professional

- **One accent.** Neutrals for ground, surface, words and lines; the accent only for the main action and what is
  chosen. A second color only when it means something, such as red for an error.
- **One primary button per screen.** The main action is `"variant": "primary"`, the rest `secondary`, and quiet ones
  such as "Back" `plain`.
- **A type scale, not sizes at random.** Body 15 to 17, small 13, headings about 22 and 28; the screen title is the
  largest thing on it. Two weights are enough: regular and semibold or bold. One family, two at most (a display face
  for titles and a text face).
- **Space on one unit.** Gaps and padding are multiples of `var(--vbf-space)` or of 4. Related things sit close,
  groups sit apart. Leave room: crowding looks cheap, space looks deliberate.
- **Records as cards in a grid.** A list of products, dishes or people uses a `template` card with the picture first
  (`aspectRatio` fixed, `objectFit: "cover"`), the name, one muted line, and the price or status stressed. The list
  becomes a grid:

  ```json
  { "style": { "display": "grid", "gridTemplateColumns": "repeat(auto-fill, minmax(220px, 1fr))", "gap": 16 } }
  ```

- **Icons where people look for them.** A header holds the search box and icon buttons for the cart, saved items and
  the account; a cart button shows its count, `"value": { "expr": "'Cart (' + string(n) + ')'" }` with
  `"icon": "shoppingCart"`; a button that saves is its heart alone (`"label_hidden": true`). Prices are whole cents
  shown with `money(item.price)`, never typed as words.
- **A measure for text and a width for the page.** Paragraphs at most about 70 characters wide; on a wide screen the
  content sits in a column of about 1100 pixels, centered.
- **Every state shown.** An `empty` sentence for a list with nothing, a `check` sentence for a wrong field, the chosen
  card outlined with a style `when` it is chosen, a disabled button that looks disabled.
- **Readable and reachable.** At least 4.5 to 1 between words and what is behind them, 3 to 1 for large words and
  icons, in light and in dark; targets of at least 44 by 44; no words under 12 pixels.
- **Calm motion.** Short transitions (120 to 200 ms) on press and hover, nothing that loops, and none under
  `prefers-reduced-motion: reduce`. A part that rises as it scrolls into view (`animationTimeline: "view()"`) ends its
  effect by `animationRange: "entry 0% entry 100%"`, so the last parts of a short page finish too.

Avoid: several bright colors, gradients behind words, borders and heavy shadows on the same card, centered paragraphs,
whole sentences in capitals, emoji in place of icons (use `app:Icon`), and placeholder words such as "Lorem ipsum" or
"Product 1".

## Recipes

**A header with search and icon buttons.** One row at the top of the first screen, held in place while the page
scrolls. The name of the place first, the search box taking the room left, then icon buttons:

```json
{ "id": "header", "kind": "app:Row", "children": ["brand", "find", "saved", "cart"], "style": "header" },
{ "id": "brand", "kind": "app:Text", "text": "Casa", "style": "brand" },
{ "id": "find", "kind": "app:TextField", "label": "Search", "label_hidden": true, "placeholder": "Search",
  "bind": "/q", "style": "search" },
{ "id": "saved", "kind": "app:Button", "label": "Saved", "icon": "favorite", "label_hidden": true,
  "variant": "plain", "on": { "go": "saved" } },
{ "id": "cart", "kind": "app:Button", "icon": "shoppingCart",
  "value": { "expr": "'Cart (' + string(size(records.Line)) + ')'" }, "on": { "go": "cart" } }
```

with these styles in the design, and the list's `filter` reading the search, such as
`item.name.lowerAscii().contains(state.q.lowerAscii())`:

```json
"header": { "position": "sticky", "top": 0, "zIndex": 2, "alignItems": "center", "gap": 8, "flexWrap": "nowrap",
            "padding": "8px 0", "background": "var(--vbf-ground)" },
"brand": { "fontSize": 22, "fontWeight": 700, "marginRight": "auto" },
"search": { "flex": 1, "minWidth": 0, "maxWidth": 420 }
```

**A tab bar on phones.** Apps with three to five main screens put them in a bar at the bottom of a phone, each tab
an icon above a short word. A button set in a column (`"flexDirection": "column"`) puts its icon above its words.
A part sits in one screen only, so each screen has its own bar with the same tabs, its own tab marked `tabOn`:

```json
{ "id": "shop-bar", "kind": "app:Row", "children": ["shop-tab-shop", "shop-tab-saved", "shop-tab-cart"],
  "style": "tabBar" },
{ "id": "shop-tab-shop", "kind": "app:Button", "label": "Shop", "icon": "home", "variant": "plain",
  "on": { "go": "shop" }, "style": ["tab", "tabOn"] },
{ "id": "shop-tab-saved", "kind": "app:Button", "label": "Saved", "icon": "favorite", "variant": "plain",
  "on": { "go": "saved" }, "style": "tab" }
```

```json
"tabBar": { "justifyContent": "space-around", "flexWrap": "nowrap", "gap": 0,
            "borderTop": "1px solid var(--vbf-line)", "background": "var(--vbf-surface)",
            "@media (max-width: 640px)": { "position": "fixed", "left": 0, "right": 0, "bottom": 0, "zIndex": 2,
                                          "paddingBottom": "env(safe-area-inset-bottom)" },
            "@media (min-width: 641px)": { "display": "none" } },
"tab": { "flexDirection": "column", "flex": 1, "fontSize": 12, "fontWeight": 500, "color": "var(--vbf-muted)",
         "padding": "6px 0" },
"tabOn": { "color": "var(--vbf-accent)" },
"page": { "paddingBottom": 72 }
```

Each screen takes the `page` style, so the bar never covers its last lines. On a wide screen the bar hides and the
header carries the same places as icon buttons.

## From a picture the person sends

When the person shows a screen they like, take its look, not its marks: no logo, brand name or picture from it.

1. **Read the tokens.** Name the ground, the surface, the words, the muted words, the lines and the accent as hex
   colors, picked from flat areas of the picture. Note the corner radius, the gap between cards, and whether it is
   dense or airy.
2. **Read the type.** Serif, sans or rounded; geometric or humanist; how big the title is next to the body. Pick the
   closest family from Google Fonts and the weights it uses.
3. **Read the layout.** How many columns at that width, where the navigation sits, what a card holds and in what
   order, which button stands out.
4. **Write it down.** Tokens into the design's `variables`, the font into `fonts` and `--vbf-font`, the card into a
   named style or `kinds`, the layout into the parts and their `style`. Give dark mode its own values, even when the
   picture shows only one.
5. **Compare and fix**, as below, until the app and the picture look like the same product.

## Look, then fix

Never give an app you have not looked at. Draw it and take pictures of it, on a phone (390 wide) and a desktop (1280
wide), in light and in dark. With the web runtime of https://github.com/verifiableformats/vbf-typescript:

```sh
npm run look -- app.vbf.json look/
```

It writes the four pictures and `report.json`, naming every text under 4.5 to 1, every target under 44 pixels and
every word under 12 pixels. Look at every screen, not only the first: `--press` presses a button by its words, in
order, as a person would to reach the screen, such as `npm run look -- app.vbf.json look-cart/ --press "Add" --press
"Cart (1)"`; the report names the title each view shows. Then:

1. Read the report and fix each problem it names.
2. Look at the pictures, next to the person's picture when there is one, and list what differs, largest first:
   layout, then color, then type, then spacing, then detail.
3. Fix the largest differences, check the file, and look again. Stop when nothing large is left, or after three rounds,
   and say what still differs.
