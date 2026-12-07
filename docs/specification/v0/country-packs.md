# Country packs

::: warning Draft
This version may still change before it is published.
:::

What a place must do by law depends on its country: how it is paid, which fiscal document it issues, how it keeps
personal data, which taxes it charges. Each country is one pack, so that a country is added without changing the core
or any other pack.

A country pack has the id `country-` and the country's two-letter code from
[ISO 3166-1](https://www.iso.org/iso-3166-country-codes.html), such as `country-br` for Brazil. It declares:

| What                 | Example for Brazil                                   |
| -------------------- | ---------------------------------------------------- |
| Currency             | `BRL`, in cents                                      |
| Languages            | `pt-BR`                                              |
| Payment methods      | Pix and cards, through a `payments` block            |
| Fiscal document      | NFC-e for sales to consumers, through a `fiscal` block |
| Privacy law          | LGPD: every personal field has a declared purpose    |
| Taxes                | The taxes a sale carries                             |

Its rules have the strength `law`: no person and no agent may waive them. A file for a place in a country uses that
country's pack, and a runtime MUST NOT publish a file for a country whose pack it does not pass.

The rules of a country pack are open. The integrations behind its blocks, such as a payment provider or a fiscal
document issuer, belong to the runtime that provides the blocks.
