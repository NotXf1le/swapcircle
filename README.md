# SwapCircle

SwapCircle is an item exchange platform for the UDG community. Find items you want, list what you can offer, and arrange direct or multi-person swaps.

[Open SwapCircle](https://swapcircle-exchange.notxf1le.chatgpt.site/app)

## How it works

- Browse the catalogue or swipe through unseen items.
- Publish items and build a wishlist.
- Accept an exchange, meet at UDG, and confirm each handover.

## Run locally

Node.js 22.13 or newer.

```sh
npm ci
npm run build
npm run db:migrate
npm run dev
```

Hosted sign-in requires GPT Sites. Local development uses D1 and R2 bindings from the [deployment template](.openai/hosting.example.json).

## Tests

```sh
npm test
npm run typecheck
```
