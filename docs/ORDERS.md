# Receiving orders

Pick the method that matches how your business works today. You can switch any time by changing `product.json`.

| Method | Best for | Setup | Visitor needs |
|---|---|---|---|
| [Checkout link](#1-checkout-link-stripe-shopify-gumroad-paypal) | Card payments, digital products | 5 min | Nothing |
| [WhatsApp](#2-whatsapp) | Chat-based selling, cash on delivery | 1 min | WhatsApp installed |
| [Order form → WhatsApp](#3-order-form--whatsapp-cash-on-delivery) | Cash on delivery with structured details | 1 min | WhatsApp installed |
| [Order form → Formspree](#4-order-form--email-via-formspree) | Orders straight to your inbox | 5 min | Nothing |
| [Order form → Google Sheets](#5-order-form--google-sheets-free-order-database) | Order tracking spreadsheet, teams | 10 min | Nothing |
| [Email](#6-email) | Simple fallback | 1 min | An email app |

---

## 1. Checkout link (Stripe, Shopify, Gumroad, PayPal…)

Create a payment link in your platform:

- **Stripe:** Dashboard → *Payment Links* → *New* → copy `https://buy.stripe.com/…`
- **Shopify:** Product → *More actions* → *Create checkout link*
- **Gumroad / Lemon Squeezy / Payhip:** every product has a share link
- **PayPal:** *Pay Links and Buttons*
- **Local gateways** (SSLCommerz, bKash, Razorpay, Paystack, Flutterwave, Mercado Pago…): most offer "payment links" or "payment pages"

```json
"cta": { "type": "link", "url": "https://buy.stripe.com/abc123", "text": "Buy now" }
```

Different link per package:

```json
"pricing": { "plans": [
  { "name": "1 bottle", "price": 29, "url": "https://buy.stripe.com/one" },
  { "name": "3 bottles", "price": 69, "url": "https://buy.stripe.com/three", "highlight": true }
] }
```

## 2. WhatsApp

```json
"business": { "name": "Bee Happy Farm", "whatsapp": "+8801712345678" },
"cta": { "type": "whatsapp", "text": "Order on WhatsApp", "message": "Hi! I want to order Wild Forest Honey." }
```

- Use the **full international number** with country code. Spaces and dashes are fine.
- A floating chat button appears automatically (turn off with `"floatingWhatsapp": false`).
- Tip: use **WhatsApp Business** with quick replies for prices and delivery info.

## 3. Order form → WhatsApp (cash on delivery)

The visitor fills a form; tapping the button opens WhatsApp with the complete, formatted order:

```
New order — Wild Forest Honey
Package: 1 kg jar
Full name: Karim
Phone number: 01712345678
Delivery address: House 12, Road 5, Dhanmondi
Quantity: 2
Total: BDT 3,260
```

```json
"order": {
  "action": "whatsapp",
  "fields": ["name", "phone", "address", "quantity", "note"],
  "shipping": 60,
  "paymentNote": "Cash on delivery: pay when you receive it."
}
```

## 4. Order form → email (via Formspree)

Orders are delivered to your inbox **without** the customer needing WhatsApp or an email app. This gives the highest completion rate.

1. Create a free account at **https://formspree.io** (free tier: 50 submissions/month). Alternatives: [Getform](https://getform.io), [Basin](https://usebasin.com), [FormSubmit](https://formsubmit.co).
2. Create a form, copy the endpoint, e.g. `https://formspree.io/f/xyzabcd`.
3. Add it:

```json
"order": {
  "action": "endpoint",
  "endpoint": "https://formspree.io/f/xyzabcd",
  "fields": ["name", "email", "phone", "address", "quantity"],
  "successMessage": "Thank you! We'll call you within 24 hours to confirm.",
  "redirect": "https://myshop.com/thank-you"
}
```

Each email contains all fields plus `product` and `total`. The hidden `_gotcha` field filters spam bots.

## 5. Order form → Google Sheets (free order database)

Every order becomes a new row in a Google Sheet that you and your team can sort, filter and mark as "shipped".

1. Create a new Google Sheet. Name the first tab **Orders**.
2. **Extensions → Apps Script.** Delete the sample code and paste the contents of [`integrations/google-sheets/Code.gs`](../integrations/google-sheets/Code.gs).
3. *Optional:* set `NOTIFY_EMAIL` at the top of the script to get an email for every order.
4. Click **Deploy → New deployment → Select type: Web app**.
   - *Execute as:* **Me**
   - *Who has access:* **Anyone**
5. Click **Deploy**, authorize, and copy the **Web app URL** (`https://script.google.com/macros/s/…/exec`).
6. Use it as your endpoint:

```json
"order": { "action": "endpoint", "endpoint": "https://script.google.com/macros/s/AKfy…/exec" }
```

Columns are created automatically from your form fields. Changed the script? Use **Deploy → Manage deployments → Edit → New version**, so the URL stays the same.

## 6. Email

```json
"business": { "name": "My Shop", "email": "orders@myshop.com" },
"cta": { "type": "email", "text": "Order by email" }
```

Or `"order": { "action": "email" }` to send the full form by email. Note: this relies on the visitor having an email app configured, so prefer Formspree for forms.

---

## Testing

Always place a test order from **your phone** after publishing. Check that:

- the WhatsApp message / email / sheet row contains every field,
- the total is right (price × quantity + delivery),
- the success message is shown.
