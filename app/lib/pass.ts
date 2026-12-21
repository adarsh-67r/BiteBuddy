// Campus Meal Pass rules from the solution blueprint.
export const CREDIT = 100; // max daily meal credit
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
];

export type Meal = {
  id: string; name: string; price: number; isVeg: boolean; image?: string;
  restaurant: string; rating?: string; tags: string[];
};

// Shown only when the viewer picks sample dishes instead of logging in to Swiggy.
export const SAMPLE_MEALS: Meal[] = [
  { id: "sample-1", name: "Ragi Dosa", price: 80, isVeg: true, restaurant: "Sample Kitchen", tags: ["Iron+", "Breakfast"] },
  { id: "sample-2", name: "Idli Sambar", price: 60, isVeg: true, restaurant: "Sample Kitchen", tags: ["Breakfast"] },
  { id: "sample-3", name: "Rajma Chawal", price: 95, isVeg: true, restaurant: "Sample Kitchen", tags: ["Protein", "Iron+"] },
  { id: "sample-4", name: "Egg Bhurji", price: 90, isVeg: false, restaurant: "Sample Kitchen", tags: ["Protein"] },
  { id: "sample-5", name: "Veg Thali", price: 100, isVeg: true, restaurant: "Sample Kitchen", tags: ["Balanced"] },
];
