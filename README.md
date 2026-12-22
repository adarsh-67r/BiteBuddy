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

<p align="center"><b><a href="https://bitebuddyapp.vercel.app">Try the demo: bitebuddyapp.vercel.app</a></b><br><sub>The hosted demo uses sample dishes because Swiggy must approve a site's web address before its login works there. The live Swiggy MCP menus work when you run the app locally.</sub></p>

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
    <td width="50%" valign="top"><img src="docs/college.png" alt="College verification page"><br><b>College</b> · <code>/college</code><br>Check documents, choose a pass tier, verify or reject. Read private appeals and reopen a review.</td>
    <td width="50%" valign="top"><img src="docs/counter.png" alt="Pickup counter page"><br><b>Counter</b> · <code>/counter</code><br>Enter the PIN and hand over the meal, at the campus gate or the restaurant. Each PIN works once.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/sponsor.png" alt="Sponsor dashboard"><br><b>Sponsor</b> · <code>/sponsor</code><br>Meals counted at PIN pickup, milestone releases, vendor checks, monthly reconciliation, a 5% audit sample, student outcomes, Form CSR-2 draft figures and anonymous feedback. Totals and a CSV export, never individual orders. Figures shown are simulated.</td>
    <td width="50%" valign="top"><b>Student</b> · <code>/student</code><br>One approved meal a day, up to ₹100, from a ₹700 weekly credit. Gate pickup or self-pickup.<br><br><b>Pass tiers</b><br>A · Full pass, pays ₹0<br>B · Half pass, pays 50%<br>C · 30-day bridge, pays ₹0</td>
  </tr>
</table>

## How it uses Swiggy MCP

1. The student logs in through Swiggy's own page (OAuth with PKCE). The token stays in an HTTP-only cookie.
2. The server calls the Food MCP tool `search_menu` for 14 approved dishes near the campus, 7 at a time.
3. It drops anything over ₹100 or out of stock.
4. It keeps only the partner restaurants set in `PARTNER_RESTAURANT_IDS`. With no list set, it shortlists up to 8 restaurants that together cover breakfast, iron, protein and balanced meals, labelled as not yet safety-checked.

The client in `app/lib/swiggy.ts` refuses any tool that is not on its short read-only list.

## Try it online

Open **[bitebuddyapp.vercel.app/student](https://bitebuddyapp.vercel.app/student)**, tap the search bar and choose **Use sample dishes**. Place an order, enter its PIN at `/counter`, then open `/sponsor`. No login needed.

Use the **Demo account** menu above the phone to switch between ten fictional students:

| Account | Shows |
|---|---|
| Kavya | Active full pass, activation notice, past meals, ready to order |
| Arjun | Half pass, order waiting at the gate |
| Meera | Meal collected today, anonymous feedback question |
| Farhan | 30-day bridge pass with days left, self-pickup order waiting |
| Nisha | Bridge pass that ended after 30 days, for the college to renew |
| Ananya, Rahul, Priya | Waiting for college verification |
| Imran | Not eligible, appeal already sent |
| Divya | Not eligible, can send an appeal |

## Run it with live menus

Needs a recent Node.js and pnpm.

```bash
git clone https://github.com/adarsh-67r/BiteBuddy.git
cd BiteBuddy/app
pnpm install
cp .env.local.example .env.local   # optional: set your campus name and location
pnpm dev
```

1. Open **http://localhost:3000/student**. Use `localhost` exactly, because the Swiggy login returns to it.
2. Tap the search bar, choose **Connect Swiggy** and log in.
3. Go back to `/student`, add a meal and place the order. Note the PIN.
4. Enter the PIN at `/counter`, then see the totals change at `/sponsor`.

No Swiggy account? Choose **Use sample dishes** instead. **Reset** in the top bar clears the demo.

## Real or simulated?

| | Part |
|---|---|
| 🟢 **Real** | Swiggy login and live dish search, in the local version |
| 🟠 **Sample** | Dishes shown after choosing **Use sample dishes**, labelled in the app |
| 🟠 **Simulated** | Students, verification, appeals, orders, payment, PINs and feedback, all stored in your browser |
| 🟠 **Simulated** | Sponsor totals: an invented mid-pilot baseline plus collected demo orders. Vendor checks, milestone releases, reconciliation, audit results and starting outcome scores are invented too |

> [!NOTE]
> Swiggy's MCP is a production service. This app only allows a short list of read-only tools, so it cannot place an order or charge an account.

## More details

<details>
<summary><b>The menu does not load</b></summary>

| What you see | What to do |
|---|---|
| "Link Swiggy to see meals near campus" | You are not logged in, or the login expired. Choose **Connect Swiggy** |
| "Try the demo with sample dishes" | You are on the hosted demo, which has no Swiggy login yet. Use sample dishes, or run it locally |
| "Couldn't load meals" | The Swiggy searches failed. Refresh the page |
| "No approved meals match" | Clear the filters. Otherwise nothing approved is in stock within ₹100 near the campus location |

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
    pass.ts         meal credit, approved dishes and sample dishes
    store.ts        demo data shared by the four pages
    swiggy.ts       Swiggy MCP client
docs/               README images
```

The demo students and their orders are in `app/lib/store.ts`.

</details>

<details>
<summary><b>Known limits</b></summary>

- All four pages must be open in the same browser, since there is no backend.
- The hosted demo hides Connect Swiggy until Swiggy allowlists its callback URL and `SWIGGY_LOGIN=on` is set. To host your own copy on Vercel, also change the address in `app/lib/swiggy.ts`.
- The Swiggy session is not refreshed. Log in again when it expires.
- The Form CSR-2 figures are a draft to copy from, not the official form.
- End-of-pilot outcomes show as due on day 100, because no pilot has run.
- No restaurant has been vetted yet, so live menus use the shortlist until a pilot sets its partner list.

</details>

## License

Source available under the [PolyForm Noncommercial License 1.0.0](LICENSE): you can read, run and modify the code for noncommercial purposes. The Swiggy name and logo belong to Swiggy. Sample dish photos are from Wikimedia Commons under their own licenses, listed in [CREDITS.txt](app/public/dishes/CREDITS.txt).
