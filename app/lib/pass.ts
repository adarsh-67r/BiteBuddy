// Campus Meal Pass rules from the solution blueprint.
export const CREDIT = 100; // max daily meal credit
export const MAX_VENDORS = 8; // the pilot uses 5-8 restaurants
export const WEEKLY = 7 * CREDIT; // renews every Monday

// Approved menu: breakfast plates and iron-forward meals (blueprint §2d).
export const APPROVED = [
  { query: "idli", tags: ["Breakfast"] },
  { query: "poha", tags: ["Breakfast"] },
  { query: "upma", tags: ["Breakfast"] },
  { query: "ragi", tags: ["Iron+", "Breakfast"] },
  { query: "dal khichdi", tags: ["Protein", "Iron+"] },
  { query: "egg bhurji", tags: ["Protein"] },
  { query: "rajma chawal", tags: ["Protein", "Iron+"] },
  { query: "veg thali", tags: ["Balanced"] },
  { query: "dosa", tags: ["Breakfast"] },
  { query: "moong dal chilla", tags: ["Protein", "Breakfast"] },
  { query: "chole chawal", tags: ["Protein", "Iron+"] },
  { query: "sprouts salad", tags: ["Protein", "Iron+"] },
  { query: "curd rice", tags: ["Balanced"] },
  { query: "dal rice", tags: ["Balanced", "Protein"] },
];

export type Meal = {
  id: string; name: string; price: number; isVeg: boolean; image?: string;
  restaurant: string; rating?: string; tags: string[];
};

// Two best restaurants per goal, then the largest menus, so breakfast places don't crowd out the other filters.
export function shortlist(byRestaurant: Map<string, Meal[]>) {
  const top = (tag?: string) => [...byRestaurant]
    .map(([id, meals]) => ({ id, n: meals.filter((m) => !tag || m.tags.includes(tag)).length }))
    .filter((r) => r.n > 0).sort((a, b) => b.n - a.n).map((r) => r.id);
  return [...new Set([...["Breakfast", "Iron+", "Protein", "Balanced"].flatMap((t) => top(t).slice(0, 2)), ...top()])].slice(0, MAX_VENDORS);
}

// Fictional partner kitchens, all safety-checked before launch.
export const VENDORS = [
  { name: "Partner kitchen 1", fix: "None needed" }, { name: "Partner kitchen 2", fix: "Closed: cold storage log" },
  { name: "Partner kitchen 3", fix: "None needed" }, { name: "Partner kitchen 4", fix: "None needed" },
  { name: "Partner kitchen 5", fix: "Closed: hand-wash station" }, { name: "Partner kitchen 6", fix: "None needed" },
];

// Demo orders in store.ts refer to these by position, so add new dishes at the end.
// Shown only when the viewer picks sample dishes instead of logging in to Swiggy.
export const SAMPLE_MEALS: Meal[] = [
  { id: "sample-1", name: "Ragi Dosa", price: 80, isVeg: true, image: "/dishes/ragi-dosa.jpg", restaurant: VENDORS[0].name, tags: ["Iron+", "Breakfast"] },
  { id: "sample-2", name: "Idli Sambar", price: 60, isVeg: true, image: "/dishes/idli-sambar.jpg", restaurant: VENDORS[1].name, tags: ["Breakfast"] },
  { id: "sample-3", name: "Rajma Chawal", price: 95, isVeg: true, image: "/dishes/rajma-chawal.jpg", restaurant: VENDORS[2].name, tags: ["Protein", "Iron+"] },
  { id: "sample-4", name: "Egg Bhurji", price: 90, isVeg: false, image: "/dishes/egg-bhurji.jpg", restaurant: VENDORS[3].name, tags: ["Protein"] },
  { id: "sample-5", name: "Veg Thali", price: 100, isVeg: true, image: "/dishes/veg-thali.jpg", restaurant: VENDORS[4].name, tags: ["Balanced"] },
  { id: "sample-6", name: "Poha", price: 50, isVeg: true, image: "/dishes/poha.jpg", restaurant: VENDORS[5].name, tags: ["Breakfast"] },
  { id: "sample-7", name: "Vegetable Upma", price: 55, isVeg: true, image: "/dishes/vegetable-upma.jpg", restaurant: VENDORS[0].name, tags: ["Breakfast"] },
  { id: "sample-8", name: "Moong Dal Chilla", price: 70, isVeg: true, image: "/dishes/moong-dal-chilla.jpg", restaurant: VENDORS[1].name, tags: ["Protein", "Breakfast"] },
  { id: "sample-9", name: "Masala Dosa", price: 75, isVeg: true, image: "/dishes/masala-dosa.jpg", restaurant: VENDORS[2].name, tags: ["Breakfast"] },
  { id: "sample-10", name: "Dal Khichdi", price: 85, isVeg: true, image: "/dishes/dal-khichdi.jpg", restaurant: VENDORS[3].name, tags: ["Protein", "Iron+"] },
  { id: "sample-11", name: "Chole Chawal", price: 90, isVeg: true, image: "/dishes/chole-chawal.jpg", restaurant: VENDORS[4].name, tags: ["Protein", "Iron+"] },
  { id: "sample-12", name: "Sprouts Salad", price: 65, isVeg: true, image: "/dishes/sprouts-salad.jpg", restaurant: VENDORS[5].name, tags: ["Protein", "Iron+"] },
  { id: "sample-13", name: "Curd Rice", price: 70, isVeg: true, image: "/dishes/curd-rice.jpg", restaurant: VENDORS[0].name, tags: ["Balanced"] },
  { id: "sample-14", name: "Dal Rice with Sabzi", price: 95, isVeg: true, image: "/dishes/dal-rice-with-sabzi.jpg", restaurant: VENDORS[1].name, tags: ["Balanced", "Protein"] },
];
