# Project rules

- Every new or materially updated public page must have a distinct 1200×630 Open Graph/X preview that reflects that page's actual content.
- Use `pageMetadata()` for standard public pages so the shared `/og/page` renderer generates the preview automatically.
- Article pages must derive preview copy from the article title, summary, type, and tags. Project pages must derive it from the case-study title, summary, category, and stack.
- When a feature update changes a page's public title, purpose, or summary, update its metadata in the same change so the generated social preview stays accurate.
- Do not expose client-confidential data, credentials, private prompts, or personal identifiers in preview images or metadata.
- Verify `og:title`, `og:description`, `og:image`, `twitter:title`, `twitter:description`, and `twitter:image` before publishing.
