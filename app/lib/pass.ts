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

// Demo orders in store.ts refer to these by position, so add new dishes at the end.
// Shown only when the viewer picks sample dishes instead of logging in to Swiggy.
export const SAMPLE_MEALS: Meal[] = [
  { id: "sample-1", name: "Ragi Dosa", price: 80, isVeg: true, restaurant: "Sample Kitchen", tags: ["Iron+", "Breakfast"] },
  { id: "sample-2", name: "Idli Sambar", price: 60, isVeg: true, restaurant: "Sample Kitchen", tags: ["Breakfast"] },
  { id: "sample-3", name: "Rajma Chawal", price: 95, isVeg: true, restaurant: "Sample Kitchen", tags: ["Protein", "Iron+"] },
  { id: "sample-4", name: "Egg Bhurji", price: 90, isVeg: false, restaurant: "Sample Kitchen", tags: ["Protein"] },
  { id: "sample-5", name: "Veg Thali", price: 100, isVeg: true, restaurant: "Sample Kitchen", tags: ["Balanced"] },
  { id: "sample-6", name: "Poha", price: 50, isVeg: true, restaurant: "Sample Kitchen", tags: ["Breakfast"] },
  { id: "sample-7", name: "Vegetable Upma", price: 55, isVeg: true, restaurant: "Sample Kitchen", tags: ["Breakfast"] },
  { id: "sample-8", name: "Moong Dal Chilla", price: 70, isVeg: true, restaurant: "Sample Kitchen", tags: ["Protein", "Breakfast"] },
  { id: "sample-9", name: "Masala Dosa", price: 75, isVeg: true, restaurant: "Sample Kitchen", tags: ["Breakfast"] },
  { id: "sample-10", name: "Dal Khichdi", price: 85, isVeg: true, restaurant: "Sample Kitchen", tags: ["Protein", "Iron+"] },
  { id: "sample-11", name: "Chole Chawal", price: 90, isVeg: true, restaurant: "Sample Kitchen", tags: ["Protein", "Iron+"] },
  { id: "sample-12", name: "Sprouts Salad", price: 65, isVeg: true, restaurant: "Sample Kitchen", tags: ["Protein", "Iron+"] },
  { id: "sample-13", name: "Curd Rice", price: 70, isVeg: true, restaurant: "Sample Kitchen", tags: ["Balanced"] },
  { id: "sample-14", name: "Dal Rice with Sabzi", price: 95, isVeg: true, restaurant: "Sample Kitchen", tags: ["Balanced", "Protein"] },
];
