# Contributing to EasyBooking

Thanks for your interest in EasyBooking — a vehicle booking platform for Bihar that removes the agent margin between vehicle owners and customers.

## Ground rules

- **Demo first:** this repository is a demo build. All payments, OTPs and data are simulated/fictional. Never add real phone numbers, real UPI IDs, API keys or any real person's documents.
- **Simple English:** all user-facing text (labels, buttons, headings) stays in simple English.
- **Mobile first:** most users in Bihar will open this on a phone. Big, easy buttons; test every change at phone width first.
- **Money rules are fixed:** 10% token advance, ₹100 owner + ₹25 customer platform fee, numbers hidden until token is paid, owner fault → token to customer, customer cancel → token to owner. Do not change these without discussing first.

## How to contribute

1. Fork the repository and create a branch: `feature/<short-name>` or `fix/<short-name>`.
2. Make your change. Keep it small and focused — one topic per pull request.
3. Run the type check before pushing:
   ```bash
   bun run typecheck
   ```
4. Open a pull request using the PR template. Describe what changed, why, and how you tested it (phone + desktop screenshots help a lot).

## Reporting bugs

Use the **Bug report** issue template. Include: what you did, what you expected, what actually happened, and your device/browser.

## Suggesting features

Use the **Feature request** issue template. The best feature requests name the real problem first (for example: "owners in my town cannot update blocked dates easily") before proposing a solution.

## Code style

- TypeScript everywhere; React client in `client/`, server actions in `server/src/actions.ts`.
- Database changes go through new Drizzle migrations in `drizzle/` — never edit an old migration that has already shipped.
- Keep demo seed data fictional (invented names, demo numbers).
