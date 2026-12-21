<p align="center">
  <img src="docs/banner.png" alt="BiteBuddy: one good meal a day, for every student who needs it" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-02060c?logo=nextdotjs&logoColor=white" alt="Next.js">
  <img src="https://img.shields.io/badge/React-02060c?logo=react&logoColor=white" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-02060c?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Tailwind_CSS-02060c?logo=tailwindcss&logoColor=white" alt="Tailwind CSS">
  <img src="https://img.shields.io/badge/Menus-Swiggy_MCP-ff5200" alt="Menus from Swiggy MCP">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-PolyForm_Noncommercial-1ba672" alt="License: PolyForm Noncommercial"></a>
</p>

**Campus Meal Pass** turns CSR funds into daily meals for verified EWS/BPL college students. They order on Swiggy and collect at the campus gate like everyone else, with no coupons and no separate queue.

<p align="center">
  <img src="docs/student-home.png" alt="Student home with an active meal pass" width="31%">
  <img src="docs/student-menu.png" alt="Menu of approved meals at zero rupees" width="31%">
  <img src="docs/student-pin.png" alt="Confirmed order with a pickup PIN" width="31%">
</p>
<p align="center"><sub>Screenshots use sample dishes. The app loads live menus after you log in to Swiggy.</sub></p>

## How a meal reaches a student

```mermaid
flowchart LR
  A["College<br/>verifies student"] --> B["Student<br/>orders a meal"] --> C["Counter<br/>checks the PIN"] --> D["Sponsor<br/>sees the totals"]
  S(["Swiggy MCP<br/>live menus"]) -.-> B
  classDef step fill:#fff1ea,stroke:#ff5200,color:#02060c
  classDef swiggy fill:#ff5200,stroke:#ff5200,color:#02060c
  class A,B,C,D step
  class S swiggy
```

<table>
  <tr>
    <td width="50%" valign="top"><img src="docs/college.png" alt="College verification page"><br><b>College</b> · <code>/college</code><br>Check documents, choose a pass tier, verify or reject.</td>
    <td width="50%" valign="top"><img src="docs/counter.png" alt="Pickup counter page"><br><b>Counter</b> · <code>/counter</code><br>Enter the PIN and hand over the meal. Each PIN works once.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/sponsor.png" alt="Sponsor dashboard"><br><b>Sponsor</b> · <code>/sponsor</code><br>Totals and a CSV export, never individual orders. Figures shown are simulated.</td>
    <td width="50%" valign="top"><b>Student</b> · <code>/student</code><br>One approved meal a day, up to ₹110.<br><br><b>Pass tiers</b><br>A · Full pass, pays ₹0<br>B · Half pass, pays 50%<br>C · 30-day bridge, pays ₹0</td>
  </tr>
</table>

## Quick start

Needs a recent Node.js and pnpm.

```bash
cd app
pnpm install
cp .env.local.example .env.local   # optional: set your campus name and location
pnpm dev
```

1. Open **http://localhost:3000/student**. Use `localhost` exactly, because the Swiggy login returns to it.
2. Tap the search bar, choose **Connect Swiggy** and log in.
3. Go back to `/student`, add a meal and place the order. Note the PIN.
4. Enter the PIN at `/counter`, then see the totals change at `/sponsor`.

**Reset** in the top bar clears the demo.

## Real or simulated?

| | Part |
|---|---|
| 🟢 **Real** | Swiggy login and live dish search |
| 🟠 **Simulated** | Students, verification, orders, payment and PINs, all stored in your browser |
| 🟠 **Simulated** | Sponsor totals: an invented mid-pilot baseline plus your demo orders |

> [!NOTE]
> Swiggy's MCP is a production service. This app only allows a short list of read-only tools, so it cannot place an order or charge an account.

## More details

<details>
<summary><b>The menu does not load</b></summary>

| What you see | What to do |
|---|---|
| "Link Swiggy to see meals near campus" | You are not logged in, or the login expired. Choose **Connect Swiggy** |
| "Couldn't load meals" | The Swiggy searches failed. Refresh the page |
| "No approved meals match" | Clear the filters. Otherwise nothing approved is in stock within ₹110 near the campus location |

</details>

<details>
<summary><b>Code layout</b></summary>

```
app/
  app/
    api/auth/       Swiggy login and callback
    api/meals/      searches approved dishes, filters by price and stock
    icon.svg        logo, used in the header and browser tab
    college/ student/ counter/ sponsor/
  components/       shared header and stat card
  lib/
    pass.ts         meal credit and approved dishes
    store.ts        demo data shared by the four pages
    swiggy.ts       Swiggy MCP client
docs/               README images
```

The student app is signed in as a demo student who is already verified. To show verification first, set `ME` to `"S1"` in `app/lib/store.ts`.

</details>

<details>
<summary><b>Known limits</b></summary>

- All four pages must be open in the same browser, since there is no backend.
- The Swiggy session is not refreshed. Log in again when it expires.
- The 30-day limit on Tier C is not enforced.
- A student who is not verified can still check out at full price, and the order is counted in the sponsor totals.
- A second order on the same day is blocked, but the app does not say why.

</details>

## License

Source available under the [PolyForm Noncommercial License 1.0.0](LICENSE): you can read, run and modify the code for noncommercial purposes. The Swiggy name and logo belong to Swiggy.
