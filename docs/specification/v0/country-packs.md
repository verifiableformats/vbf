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

## Brazil

The `country-br` pack is the first. A file for a place in Brazil adds `country-br@0.1.0` to `uses` and declares:

| Entity of kind        | Records                                                                              |
| --------------------- | ------------------------------------------------------------------------------------ |
| `country-br:Business` | Exactly one: legal name, CNPJ, state, tax regime and, when it signs people in or takes payments, a privacy contact. |
| `country-br:ItemTax`  | When the file needs `fiscal`: one per item sold, with the item's id, NCM, CFOP, origin, ICMS situation and, when it applies, CEST. |

```json
{
  "uses": ["app@0.1.0", "food@0.1.0", "country-br@0.1.0"],
  "needs": ["orders", "payments", "fiscal"],
  "data": {
    "Business": { "kind": "country-br:Business" },
    "Tax": { "kind": "country-br:ItemTax" }
  },
  "records": {
    "Business": [
      {
        "id": "main",
        "legal_name": "Lanchonete da Esquina Ltda",
        "cnpj": "12ABC34501DE35",
        "state": "SP",
        "tax_regime": "simples",
        "privacy": { "contact": "privacidade@lanchonete.example" }
      }
    ],
    "Tax": [{ "id": "burger", "ncm": "21069090", "cfop": "5102", "origin": 0, "icms": "102" }]
  }
}
```

The CNPJ is written without punctuation, in the alphanumeric form the Federal Revenue issues since July 2026 or the
numeric form before it. A file that takes payments MUST need `fiscal`, so that each sale carries its NFC-e, unless the
business is an MEI, which does not issue one for sales to individuals. The problems are the `country-br.*` codes in the
[pack's README](https://github.com/verifiableformats/vbf-pack-country-br#problems).
