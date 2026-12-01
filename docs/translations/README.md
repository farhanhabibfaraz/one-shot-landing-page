# UI translations

Copy the `labels` object from a file below into your `product.json`, set `seo.lang` (and `seo.locale` for number formatting), then write your own copy in the same language.

| Language | File | `seo.lang` | Example `seo.locale` |
|---|---|---|---|
| Bangla | [bn.json](bn.json) | `bn` | `bn-BD` |
| Spanish | [es.json](es.json) | `es` | `es-ES`, `es-MX` |
| French | [fr.json](fr.json) | `fr` | `fr-FR` |
| Portuguese | [pt.json](pt.json) | `pt` | `pt-BR` |
| Arabic (RTL) | [ar.json](ar.json) | `ar` | `ar-AE` |
| Hindi | [hi.json](hi.json) | `hi` | `hi-IN` |

Missing your language? Copy `es.json`, translate the values (keep the keys), and open a pull request. Native speakers: corrections are very welcome. 🙏

The full list of keys with English defaults is `DEFAULT_LABELS` in [src/render.js](../../src/render.js).
