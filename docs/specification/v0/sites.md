# Sites

::: warning Draft
This version may still change before it is published.
:::

A file whose screens each have an address is also a site. A publisher writes every screen as a page of plain HTML at
its address, so the site is read the same by people, search engines and programs that fetch it, with no script. The
same file still runs as an app; publishing changes nothing in it.

A site uses the `app` pack for its parts and the `site` pack for the rules a site keeps:

| Rule        | What it keeps                                                                                  |
| ----------- | ---------------------------------------------------------------------------------------------- |
| `site.path` | Every screen has a `path`, so every screen is a page.                                          |
| `site.home` | The screen that opens first is at `/`.                                                         |
| `site.static` | Every part is one a page shows as it is: screens, the design, words, pictures, rows, columns, cards, buttons, dividers, icons, video and audio. Fields, lists and tabs stay in apps. |
| `site.data` | The file keeps no data, records, roles or blocks, and no screen keeps state: a site is the same for everyone. |
| `site.link` | An action goes to a screen with `go`, or opens a web, mail or phone address with `open`.       |

## Pages

A screen at `/` is written to `index.html`, a screen at `/about` to `about/index.html`, and a screen at `/404` to
`404.html`, the page a host shows for an address it does not have. Every page links the one style sheet, `site.css`,
which holds the default look ([Rendering](./rendering#the-default-look)), the design and the styles of every part.

A publisher:

- MUST write the words of the file escaped, with a line break where the words have one.
- MUST work out every expression when it publishes, and leave out a part whose `visible` is false. A style with `when`
  applies when its condition holds at that moment.
- MUST write links between pages relative to the page, so the site works from any folder; the page for a missing
  address uses links from the root, since a host shows it at any depth.
- MUST write the language of the pages in `<html lang>`: the design's `language` when it has one, else the language
  the publisher is asked for. Prices follow the design's `currency` the same way.
- MUST give each page a title, the screen's `description` as its description, and the design's `icon` as its icon.
  When it is told the site's https address, it also writes canonical links, link previews (`og:` properties, with the
  screen's `image`), `sitemap.xml`, and the sitemap's place in `robots.txt`.
- SHOULD give every picture its width and height, load the first picture of a page at once and the rest as they come
  into view.
- MUST play every rule that moves something only for people who have not asked for less motion, and an effect that
  follows scrolling only where the browser draws it. Pages cross-fade into one another under the same guard.
- MUST copy every picture the pages show from beside the file to the same path in the site, and refuse a picture
  outside the file's folder.

A publisher MAY also write a preview, for an editor that shows the site while it is made: every element then names the
part it comes from in `data-vbf-part`, and the pages ask search engines not to index them.

## Scroll effects

A style may follow scrolling with `animationTimeline: "view()"`. End such an effect by the time the part has fully
come into view (`animationRange: "entry 0% entry 100%"`): a part near the end of a short page may never scroll further,
and an effect that ends later leaves it half drawn.
