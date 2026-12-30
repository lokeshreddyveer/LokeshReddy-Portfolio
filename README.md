# lokeshreddy.dev

**Live site: [lokeshreddy.dev](https://lokeshreddy.dev)**

A Generative AI Engineer's portfolio covering retrieval, agents, evaluation and LLM security.

## What is in it

- **Career story.** A side-scrolling walk from college to the current role. It plays by itself, can be scrolled by hand, and works on desktop, tablet and phone. Reduced-motion users get a plain page.
- **Projects.** Each write-up starts with the result, then the problem, how it works and what went wrong.
- **How I build.** The rules behind the work, with demos of a request passing its checks and of attacks being stopped.
- **Reddy.** An assistant that answers from the site's own pages and cites them, or says it cannot.

## Built with

Next.js, React and TypeScript. The art is hand-written SVG and CSS, with one WebGL shader for the sky. Hosted on Vercel.

## Running it

Needs Node 22.13 or newer and pnpm.

```sh
pnpm install
pnpm dev        # http://localhost:3000
pnpm build
pnpm start
```

To let Reddy call a model, set `REDDY_LLM_ENABLED=true` and at least one provider key (for example `GEMINI_API_KEY` or `GROQ_API_KEY`). Keys stay server side.

## Social previews

Each public page has its own 1200x630 preview. Use `pageMetadata()` so it is generated from the page content, and update it when a page's title or summary changes.

## Contact

[lokeshreddy.dev/contact](https://lokeshreddy.dev/contact)
