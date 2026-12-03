// Approximate nutrition per 100 g (general reference values).
// Keys must match the class names returned by the trained model (lowercase).
const FRUIT_INFO = {
  apple:    { category: "Fruit",     calories: 52, carbs: 14,  note: "Crisp and sweet, rich in fibre." },
  banana:   { category: "Fruit",     calories: 89, carbs: 23,  note: "A quick energy source with potassium." },
  orange:   { category: "Fruit",     calories: 47, carbs: 12,  note: "Well known for vitamin C." },
  mango:    { category: "Fruit",     calories: 60, carbs: 15,  note: "Sweet tropical fruit with vitamin A." },
  grape:    { category: "Fruit",     calories: 69, carbs: 18,  note: "Small, juicy and naturally sweet." },
  lemon:    { category: "Fruit",     calories: 29, carbs: 9,   note: "Sour citrus fruit high in vitamin C." },
  tomato:   { category: "Vegetable", calories: 18, carbs: 3.9, note: "Botanically a fruit, used as a vegetable." },
  potato:   { category: "Vegetable", calories: 77, carbs: 17,  note: "Starchy root vegetable." },
  cucumber: { category: "Vegetable", calories: 15, carbs: 3.6, note: "Very high water content." },
  carrot:   { category: "Vegetable", calories: 41, carbs: 10,  note: "Crunchy root rich in beta-carotene." },
  onion:    { category: "Vegetable", calories: 40, carbs: 9.3, note: "Pungent bulb used in cooking." },
};

export function getFruitInfo(name) {
  if (!name) return null;
  return FRUIT_INFO[String(name).toLowerCase().trim()] || null;
}

export default FRUIT_INFO;
