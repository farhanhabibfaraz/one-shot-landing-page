# Getting started (no code needed)

This guide is for **business owners**. You don't need to install anything or know how to code. In about 15 minutes you will have a live product page with its own web address.

---

## What you need

- A computer with a modern browser (Chrome, Edge, Firefox or Safari)
- Your product details: name, price, what makes it good, how people can buy it
- A good **photo** of your product (phone photos are fine; use daylight and a clean background)
- *Optional:* a free account on an AI chat ([Claude](https://claude.ai), [ChatGPT](https://chatgpt.com) or [Gemini](https://gemini.google.com)) for professional copy

---

## Step 1: Open the builder

Open **https://farhanhabibfaraz.github.io/one-shot-landing-page/builder/**

*Or* download [`oneshot-builder.html`](../dist/oneshot-builder.html) (click **Download raw file** on GitHub) and double-click it. It works offline, and nothing you type leaves your computer.

The left side is where you work. The right side is a live preview of your page. Switch between **🖥 Desktop** and **📱 Mobile** to see how customers will see it. Most of your visitors will be on a phone.

## Step 2: Choose how to write your page

### Option A: Quick start (2 minutes, no AI)

1. Fill in the **Quick start** form: business name, product, price, benefits, photo.
2. Choose **how customers buy**:
   - **WhatsApp**: the button opens a chat with you and a ready-made order message.
   - **Order form**: customers fill in name, phone, address and quantity. Perfect for **cash on delivery**. Orders arrive on your WhatsApp or email.
   - **Checkout link**: send people to your Stripe / Shopify / Gumroad / PayPal payment page.
   - **Email**: opens an email to you.
3. Click **⚡ Generate my page**.

### Option B: AI one-shot (5 minutes, best copy)

1. Open the **AI one-shot** tab.
2. In box 1, describe your product the way you would to a friend. Include:
   - what it is and who it is for
   - price and currency
   - the 3–6 best things about it
   - how people buy (payment link, WhatsApp number, cash on delivery)
   - delivery time and your return policy
   - **real** customer reviews, copied word for word (if you have any)
3. Click **📋 Copy prompt**, open an AI chat, paste, and send.
4. Copy the AI's whole answer, paste it in box 3, and click **✨ Build my page**.

> **Read everything before you publish.** AI can make mistakes. The prompt tells it never to invent reviews, numbers or guarantees, but you are responsible for what your page says.

A ready-to-fill brief template is in [prompts/brief-template.md](../prompts/brief-template.md).

## Step 3: Make it yours

Open the **Design** tab:

- **Theme**: pick the mood that fits your product (Blush for beauty, Earth for handmade, Ocean for gadgets…).
- **Brand color**: use your logo color.
- **Announcement bar**: e.g. "🚚 Free delivery this week". Add a **countdown** only for a real deadline.
- **Sections**: switch sections on or off.

Want to change a specific sentence? Open the **JSON** tab, find the text and edit it. Keep the quotes `"..."` and commas intact. If something breaks, the status bar at the bottom tells you where.

## Step 4: Check the status bar

At the bottom left you'll see:

- **✔ Ready to publish**: no errors.
- **✖ errors**: things that must be fixed (for example, a WhatsApp number without a country code).
- **tips**: suggestions that improve sales and Google ranking. Click to read them.

## Step 5: Download and publish

1. Click **⬇ Download page**. You get one file: `index.html`.
2. Go to **[app.netlify.com/drop](https://app.netlify.com/drop)** and drag `index.html` onto the page.
3. Netlify gives you a free link like `https://sunny-honey-123.netlify.app`. **Your page is live!**
4. Create a free Netlify account to keep the site and change its name. You can also connect your own domain later: see [DEPLOY.md](DEPLOY.md).

Also click **Save JSON** and keep `product.json` somewhere safe. Next time, use **Import JSON** to continue editing exactly where you left off.

## Step 6: Get your first visitors

- Put the link in your **Instagram / TikTok bio** and **WhatsApp Business** catalog.
- Share it in your **Facebook page** posts and groups.
- Use it as the destination of your **Facebook / Instagram / TikTok ads**. Add your Pixel ID (see [CONFIG.md](CONFIG.md#analytics)) to measure orders.
- Print a **QR code** of the link on your packaging and flyers.

## Updating your page

Change your price or add new reviews: open the builder → **Import JSON** → edit → **Download page** → drag the new file onto your Netlify site's **Deploys** tab. Done.

---

**Stuck?** Read the [FAQ](FAQ.md) or [open an issue](https://github.com/farhanhabibfaraz/one-shot-landing-page/issues/new/choose). We are happy to help.
