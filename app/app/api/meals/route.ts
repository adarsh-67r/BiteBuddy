import { NextRequest } from "next/server";
import { callTool, CAMPUS, CAN_LOGIN, SwiggyAuthError } from "@/lib/swiggy";
import { CREDIT, APPROVED, MAX_VENDORS, type Meal } from "@/lib/pass";

const BATCH = 7;
// Swiggy restaurant IDs of vetted partners. When empty, the menu falls back to a labelled shortlist.
const PARTNERS = (process.env.PARTNER_RESTAURANT_IDS ?? "").split(",").map((s) => s.trim()).filter(Boolean);

type Item = {
  name: string; price?: number; isVeg?: boolean; menu_item_id?: string; inStock?: number;
  restaurant_id?: string; restaurant_name?: string; imageUrl?: string; rating?: string | number;
};

export async function GET(req: NextRequest) {
  const token = req.cookies.get("swiggy_token")?.value;
  if (!token) return Response.json({ connected: false, canLogin: CAN_LOGIN }, { status: 401 });

  try {
    // Approved list = dietitian-set dish keywords, searched live on Swiggy near campus.
    const failures: Error[] = [];
    const search = (a: (typeof APPROVED)[number]) =>
      callTool(token, "search_menu", { query: a.query, latitude: CAMPUS.lat, longitude: CAMPUS.lng })
        .then((d) => ({ a, items: (d?.items ?? []) as Item[] }))
        .catch((e) => {
          if (e instanceof SwiggyAuthError) throw e;
          failures.push(e); // one failed query shouldn't blank the menu
          return { a, items: [] as Item[] };
        });
    // Swiggy asks callers not to send large parallel bursts, so search in batches.
    const results: Awaited<ReturnType<typeof search>>[] = [];
    for (let i = 0; i < APPROVED.length; i += BATCH) results.push(...(await Promise.all(APPROVED.slice(i, i + BATCH).map(search))));
    if (failures.length === APPROVED.length) throw failures[0];

    const seen = new Set<string>();
    const byRestaurant = new Map<string, Meal[]>();
    for (const { a, items } of results) {
      for (const it of items) {
        const key = `${it.restaurant_id}:${it.menu_item_id ?? it.name}`;
        if (seen.has(key) || it.price == null || it.price > CREDIT || it.inStock === 0) continue;
        seen.add(key);
        const rid = String(it.restaurant_id ?? it.restaurant_name);
        if (!byRestaurant.has(rid)) byRestaurant.set(rid, []);
        byRestaurant.get(rid)!.push({
          id: key, name: it.name, price: it.price, isVeg: !!it.isVeg, image: it.imageUrl,
          restaurant: it.restaurant_name ?? "Partner kitchen", rating: it.rating ? String(it.rating) : undefined,
          tags: a.tags,
        });
      }
    }
    // Without a partner list, shortlist the restaurants that offer the most approved dishes.
    const chosen = PARTNERS.length ? PARTNERS.filter((id) => byRestaurant.has(id))
      : [...byRestaurant].sort((a, b) => b[1].length - a[1].length).slice(0, MAX_VENDORS).map(([id]) => id);
    const meals = chosen.flatMap((id) => byRestaurant.get(id)!);
    return Response.json({ connected: true, campus: CAMPUS.name, credit: CREDIT, meals, restaurants: chosen.length, vetted: PARTNERS.length > 0 });
  } catch (e) {
    if (e instanceof SwiggyAuthError) return Response.json({ connected: false, canLogin: CAN_LOGIN }, { status: 401 });
    return Response.json({ connected: true, error: String((e as Error).message) }, { status: 502 });
  }
}
