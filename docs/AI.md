# The AI one-shot workflow

OneShot Landing ships with a carefully engineered prompt that turns a short product description into a **complete, valid `product.json`**: headline, benefits, FAQ, theme choice, order flow, everything.

There are three ways to use it.

## 1. Any AI chat (free, no API key)

1. Fill in the [brief template](../prompts/brief-template.md) (or just write a few honest sentences).
2. Get the prompt:
   - **Web builder:** *AI one-shot* tab → type the brief → **Copy prompt**
   - **CLI:** `npx oneshot prompt --brief-file brief.txt | pbcopy` (macOS) / `| clip` (Windows) / `| xclip -sel c` (Linux)
   - **Manually:** copy [prompts/one-shot-prompt.md](../prompts/one-shot-prompt.md) and replace the brief placeholder
3. Paste into [Claude](https://claude.ai), [ChatGPT](https://chatgpt.com), [Gemini](https://gemini.google.com), Copilot, Mistral, DeepSeek or any other chat.
4. Paste the answer back into the builder (*AI one-shot → Build my page*) or save it as `product.json`.

The builder and CLI tolerate the usual AI chatter: text before and after the JSON, ```` ```json ```` fences, trailing commas and curly quotes are cleaned up automatically.

## 2. The `ai` command (Claude API, fully automatic)

```bash
npm install
export ANTHROPIC_API_KEY=sk-ant-...      # https://console.anthropic.com
npx oneshot ai "Handmade lavender soy candle, 40-hour burn, \$24 …"
# or
npx oneshot ai --brief-file brief.txt -o candle-page
```

What happens:

1. Your brief is sent to Claude with the one-shot system prompt (streaming, so long answers never time out).
2. The answer is parsed and **validated**. If anything is wrong, the errors are sent back and Claude fixes its own JSON (one automatic repair round).
3. `candle-page/product.json` and `candle-page/dist/index.html` are written.

Options:

| Option | Default | Description |
|---|---|---|
| `--model <id>` / `ONESHOT_MODEL` | `claude-opus-5-5` | Any Claude model id, e.g. `claude-sonnet-5-5` for a faster/cheaper run. |
| `--brief-file <file>` | | Read the brief from a file. |
| `-o, --out <dir>` | product name | Output folder. |

The cost per page is typically a few cents. With the default model, a server-side fallback is enabled so a rare refusal is retried on another model automatically.

## 3. Your own code

```js
import Anthropic from '@anthropic-ai/sdk';
import { SYSTEM_PROMPT, extractJson, validateConfig, renderPage } from 'one-shot-landing-page';

const client = new Anthropic();
const msg = await client.messages.stream({
  model: 'claude-opus-5-5',
  max_tokens: 64000,
  system: SYSTEM_PROMPT,
  messages: [{ role: 'user', content: `MY PRODUCT BRIEF:\n${brief}\n\nWrite the complete JSON for my landing page.` }],
}).finalMessage();

const config = extractJson(msg.content.filter((b) => b.type === 'text').map((b) => b.text).join(''));
if (validateConfig(config).valid) fs.writeFileSync('index.html', renderPage(config));
```

---

## What makes the prompt good

The prompt in [`src/prompt.js`](../src/prompt.js) encodes conversion copywriting best practice and hard honesty rules:

- **Outcome-first headlines** under 10 words, no hype words.
- **Problem → Agitation → Solution** structure, features translated into benefits.
- **6th–8th grade reading level**, second person, short sentences.
- **FAQ that removes real objections**: price, delivery, payment, quality, returns.
- **Smart design choices**: theme and font matched to the product category, order flow matched to how you sell.
- **Honesty:** never invents testimonials, ratings, statistics, awards, certifications, health claims, deadlines or guarantees. Sections without real facts are left out.
- **Any language:** write your brief in Bangla, Spanish, Arabic… and the copy *and* UI labels come back in that language.

## Getting better results

- **Give specifics.** "Raw honey from Sundarbans mangrove forest, harvested April–June, never heated" beats "good honey".
- **Name your customer.** "Busy mothers in Dhaka who want healthy breakfasts" lets the AI write to someone.
- **Paste real reviews** word for word, with first names. They are the most persuasive part of any page.
- **Say how you sell.** Payment link? WhatsApp number? Cash on delivery? Delivery fee?
- **Iterate.** Ask the same chat: *"Make the headline more emotional"*, *"Write it for men 40+"*, *"Shorter FAQ answers"*. Then paste the new JSON.
- To polish an existing page, use [prompts/improve-copy.md](../prompts/improve-copy.md).

> ⚠️ **You are the publisher.** Read every sentence before going live. Remove anything that isn't true for your business.
