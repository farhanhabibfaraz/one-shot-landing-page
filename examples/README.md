# Examples

Five complete, realistic configs. **All brands, people and reviews here are fictional** and exist only to demonstrate features.

| File | Demonstrates |
|---|---|
| [honey.json](honey.json) | `earth` theme · BDT currency · cash-on-delivery order form → WhatsApp · package picker with delivery fee · problem section · guarantee |
| [serum.json](serum.json) | `blush` theme · Stripe Payment Links per bundle · countdown announcement · stats · testimonials with rating · guarantee with signature |
| [desk-lamp.json](desk-lamp.json) | `ocean` theme + `grotesk` font · checkout link · 6 features · highlights rows · comparison table · variants |
| [coffee.json](coffee.json) | `sunset` theme · EUR · order form → Formspree endpoint · subscription plan · variants as "Grind" |
| [fitness-program.json](fitness-program.json) | `midnight` dark theme · digital product via Gumroad · problem/solution · highlights |

Build any of them:

```bash
npx oneshot build examples/serum.json -o out/serum
npx oneshot dev examples/honey.json      # live preview
```

Images live in [`assets/`](assets/) (simple SVG illustrations so the demos work offline. Use real photos for your page!).
