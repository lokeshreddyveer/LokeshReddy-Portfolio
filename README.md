# lokeshreddy.dev

My portfolio: production RAG, agent workflows, evaluation and security work. Built with Next.js and hosted on Vercel.

## Running it

Needs Node 22.13 or newer and pnpm.

```sh
pnpm install
pnpm dev        # http://localhost:3000
pnpm build
pnpm start
```

## Reddy assistant

Reddy answers from the portfolio content on its own. To let it call a model, set `REDDY_LLM_ENABLED=true` and at least one provider key (for example `GEMINI_API_KEY` or `GROQ_API_KEY`). Keys stay server side.

## Social previews

Each public page has its own 1200x630 preview. Use `pageMetadata()` so it is generated from the page content, and update it when a page's title or summary changes.
