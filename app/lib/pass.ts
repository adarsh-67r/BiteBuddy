// Campus Meal Pass rules from the solution blueprint.
export const CREDIT = 110; // max daily meal credit, ₹80–110 per evidence brief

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
];

export type Meal = {
  id: string; name: string; price: number; isVeg: boolean; image?: string;
  restaurant: string; rating?: string; tags: string[];
};
