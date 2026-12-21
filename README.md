# BiteBuddy: Campus Meal Pass

CSR-funded daily meals for verified EWS/BPL college students, ordered through Swiggy and collected at the campus gate like any other order.

This is a prototype for a case competition. It reads live menus from the Swiggy Food MCP. Everything after "Place Order" is simulated.

## How it works

| Page | Who uses it | What it does |
|---|---|---|
| `/college` | College nodal officer | Checks documents, sets a pass tier, verifies or rejects students |
| `/student` | Student | Picks one approved meal a day (up to ₹110), chooses a pickup slot, gets a 4-digit PIN |
| `/counter` | Pickup counter staff | Verifies the PIN. Each PIN works once, on the day of the order |
| `/sponsor` | CSR sponsor | Shows totals for meals served, grant use and redemption, with a CSV export. No individual orders |

Pass tiers: **A** full pass (student pays ₹0), **B** half pass (student pays 50%), **C** 30-day bridge (₹0).

## Run it

Needs a recent Node.js and pnpm.

```bash
cd app
pnpm install
cp .env.local.example .env.local   # optional: set your campus name and location
pnpm dev
```

Open http://localhost:3000. Use `localhost` exactly, because the Swiggy login returns to that address.

To load menus, open `/student`, tap the search bar, choose **Connect Swiggy** and log in with a Swiggy account.

The student app is signed in as a demo student who is already verified. To show verification first, set `ME` to `"S1"` in `app/lib/store.ts`. **Reset** in the top bar clears the demo data.

## What is real and what is simulated

| Part | Status |
|---|---|
| Swiggy login (OAuth with PKCE) | Real |
| Dish search (`search_menu`) | Real, needs login |
| Students, verification, orders, payment, PINs | Simulated, stored in the browser's localStorage |
| Sponsor dashboard totals | Invented mid-pilot baseline plus orders placed in the demo |

The Swiggy MCP is a production service, so `app/lib/swiggy.ts` only allows a short list of read-only tools. The app cannot place an order or charge an account.

## Code layout

```
app/
  app/
    api/auth/       Swiggy login and callback
    api/meals/      searches approved dishes, filters by price and stock
    college/ student/ counter/ sponsor/
  components/       shared header and stat card
  lib/
    pass.ts         meal credit and approved dishes
    store.ts        demo data shared by the four pages
    swiggy.ts       Swiggy MCP client
```

Built with Next.js, React, TypeScript and Tailwind CSS.

## Known limits

- All four pages must be open in the same browser, since there is no backend.
- The Swiggy session is not refreshed. Log in again when it expires.
- The 30-day limit on Tier C is not enforced.

## License

Source available under the [PolyForm Noncommercial License 1.0.0](LICENSE): you can read, run and modify the code for noncommercial purposes. The Swiggy name and logo belong to Swiggy.
