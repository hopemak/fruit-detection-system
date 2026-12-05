// Approximate nutrition per 100 g (general reference values).
// Weight and size are TYPICAL values for one item, not measured from the photo.
// Keys must match the class names returned by the trained model (lowercase).
const FRUIT_INFO = {
  "apple":        { category: "Fruit",     calories: 52,  carbs: 14,   protein: 0.3, fat: 0.2, fiber: 2.4, weight: "about 180 g",       size: "7-8 cm wide",          note: "Crisp and sweet, rich in fibre." },
  "banana":       { category: "Fruit",     calories: 89,  carbs: 23,   protein: 1.1, fat: 0.3, fiber: 2.6, weight: "about 120 g",       size: "18-20 cm long",        note: "A quick energy source with potassium." },
  "beetroot":     { category: "Vegetable", calories: 43,  carbs: 10,   protein: 1.6, fat: 0.2, fiber: 2.8, weight: "about 80 g",        size: "5-7 cm wide",          note: "Earthy root rich in folate." },
  "bell pepper":  { category: "Vegetable", calories: 31,  carbs: 6,    protein: 1,   fat: 0.3, fiber: 2.1, weight: "about 120-150 g",   size: "8-10 cm long",         note: "Crunchy and high in vitamin C." },
  "cabbage":      { category: "Vegetable", calories: 25,  carbs: 5.8,  protein: 1.3, fat: 0.1, fiber: 2.5, weight: "about 900 g",       size: "15-20 cm wide",        note: "Leafy head, rich in vitamin K." },
  "capsicum":     { category: "Vegetable", calories: 31,  carbs: 6,    protein: 1,   fat: 0.3, fiber: 2.1, weight: "about 120-150 g",   size: "8-10 cm long",         note: "Another name for bell pepper, high in vitamin C." },
  "carrot":       { category: "Vegetable", calories: 41,  carbs: 10,   protein: 0.9, fat: 0.2, fiber: 2.8, weight: "about 60 g",        size: "15-18 cm long",        note: "Crunchy root rich in beta-carotene." },
  "cauliflower":  { category: "Vegetable", calories: 25,  carbs: 5,    protein: 1.9, fat: 0.3, fiber: 2,   weight: "about 600 g",       size: "15 cm wide head",      note: "Mild, versatile and rich in vitamin C." },
  "chilli pepper":{ category: "Vegetable", calories: 40,  carbs: 8.8,  protein: 1.9, fat: 0.4, fiber: 1.5, weight: "about 15 g",        size: "5-10 cm long",         note: "Hot pepper, very high in vitamin C." },
  "corn":         { category: "Vegetable", calories: 86,  carbs: 19,   protein: 3.2, fat: 1.2, fiber: 2.7, weight: "about 250 g per ear", size: "15-20 cm long ear",  note: "Sweet kernels with fibre and B vitamins." },
  "cucumber":     { category: "Vegetable", calories: 15,  carbs: 3.6,  protein: 0.7, fat: 0.1, fiber: 0.5, weight: "about 300 g",       size: "20-25 cm long",        note: "Very high water content." },
  "eggplant":     { category: "Vegetable", calories: 25,  carbs: 5.9,  protein: 1,   fat: 0.2, fiber: 3,   weight: "about 450 g",       size: "15-20 cm long",        note: "Soft, spongy flesh, low in calories." },
  "garlic":       { category: "Vegetable", calories: 149, carbs: 33,   protein: 6.4, fat: 0.5, fiber: 2.1, weight: "about 40 g per bulb", size: "5 cm wide bulb",     note: "Strong flavour, used in small amounts." },
  "ginger":       { category: "Vegetable", calories: 80,  carbs: 18,   protein: 1.8, fat: 0.8, fiber: 2,   weight: "about 30 g per piece", size: "5-10 cm long root", note: "Spicy root used for flavour and tea." },
  "grape":        { category: "Fruit",     calories: 69,  carbs: 18,   protein: 0.7, fat: 0.2, fiber: 0.9, weight: "about 5 g each",    size: "about 2 cm each",      note: "Small, juicy and naturally sweet." },
  "grapes":       { category: "Fruit",     calories: 69,  carbs: 18,   protein: 0.7, fat: 0.2, fiber: 0.9, weight: "about 5 g each",    size: "about 2 cm each",      note: "Small, juicy and naturally sweet." },
  "jalepeno":     { category: "Vegetable", calories: 29,  carbs: 6.5,  protein: 0.9, fat: 0.4, fiber: 2.8, weight: "about 14 g",        size: "5-9 cm long",          note: "Medium-hot green pepper." },
  "kiwi":         { category: "Fruit",     calories: 61,  carbs: 15,   protein: 1.1, fat: 0.5, fiber: 3,   weight: "about 75 g",        size: "5-6 cm long",          note: "Tangy fruit, very high in vitamin C." },
  "lemon":        { category: "Fruit",     calories: 29,  carbs: 9.3,  protein: 1.1, fat: 0.3, fiber: 2.8, weight: "about 60-100 g",    size: "5-7 cm long",          note: "Sour citrus fruit high in vitamin C." },
  "lettuce":      { category: "Vegetable", calories: 15,  carbs: 2.9,  protein: 1.4, fat: 0.2, fiber: 1.3, weight: "about 360 g per head", size: "15 cm wide head",   note: "Light, crisp salad leaves." },
  "mango":        { category: "Fruit",     calories: 60,  carbs: 15,   protein: 0.8, fat: 0.4, fiber: 1.6, weight: "about 200-330 g",   size: "10-12 cm long",        note: "Sweet tropical fruit with vitamin A." },
  "onion":        { category: "Vegetable", calories: 40,  carbs: 9.3,  protein: 1.1, fat: 0.1, fiber: 1.7, weight: "about 110 g",       size: "6-8 cm wide",          note: "Pungent bulb used in cooking." },
  "orange":       { category: "Fruit",     calories: 47,  carbs: 12,   protein: 0.9, fat: 0.1, fiber: 2.4, weight: "about 130 g",       size: "7-8 cm wide",          note: "Well known for vitamin C." },
  "paprika":      { category: "Vegetable", calories: 31,  carbs: 6,    protein: 1,   fat: 0.3, fiber: 2.1, weight: "about 120-150 g",   size: "8-10 cm long",         note: "Shown as a fresh red pepper. Dried paprika powder has far more calories." },
  "pear":         { category: "Fruit",     calories: 57,  carbs: 15,   protein: 0.4, fat: 0.1, fiber: 3.1, weight: "about 180 g",       size: "8-10 cm long",         note: "Juicy and high in fibre." },
  "peas":         { category: "Vegetable", calories: 81,  carbs: 14,   protein: 5.4, fat: 0.4, fiber: 5.1, weight: "about 7 g per pod", size: "5-8 cm long pod",      note: "Small sweet seeds, high in protein and fibre." },
  "pineapple":    { category: "Fruit",     calories: 50,  carbs: 13,   protein: 0.5, fat: 0.1, fiber: 1.4, weight: "about 1.5 kg",      size: "25-30 cm tall",        note: "Sweet and tangy, with vitamin C." },
  "pomegranate":  { category: "Fruit",     calories: 83,  carbs: 19,   protein: 1.7, fat: 1.2, fiber: 4,   weight: "about 280 g",       size: "8-12 cm wide",         note: "Seed-filled fruit rich in antioxidants." },
  "potato":       { category: "Vegetable", calories: 77,  carbs: 17,   protein: 2,   fat: 0.1, fiber: 2.2, weight: "about 170 g",       size: "7-10 cm long",         note: "Starchy root vegetable." },
  "raddish":      { category: "Vegetable", calories: 16,  carbs: 3.4,  protein: 0.7, fat: 0.1, fiber: 1.6, weight: "about 20 g",        size: "2-4 cm wide",          note: "Peppery, crunchy and very low in calories." },
  "radish":       { category: "Vegetable", calories: 16,  carbs: 3.4,  protein: 0.7, fat: 0.1, fiber: 1.6, weight: "about 20 g",        size: "2-4 cm wide",          note: "Peppery, crunchy and very low in calories." },
  "soy beans":    { category: "Legume",    calories: 446, carbs: 30,   protein: 36.5,fat: 20,  fiber: 9.3, weight: "about 0.15 g per bean", size: "0.5-1 cm per bean", note: "Values are for dry beans. Very high in protein." },
  "spinach":      { category: "Vegetable", calories: 23,  carbs: 3.6,  protein: 2.9, fat: 0.4, fiber: 2.2, weight: "about 30 g per handful", size: "5-10 cm per leaf", note: "Leafy green rich in iron and vitamin K." },
  "sweetcorn":    { category: "Vegetable", calories: 86,  carbs: 19,   protein: 3.2, fat: 1.2, fiber: 2.7, weight: "about 250 g per ear", size: "15-20 cm long ear",  note: "Sweet kernels with fibre and B vitamins." },
  "sweetpotato":  { category: "Vegetable", calories: 86,  carbs: 20,   protein: 1.6, fat: 0.1, fiber: 3,   weight: "about 130 g",       size: "10-15 cm long",        note: "Sweet root rich in vitamin A." },
  "tomato":       { category: "Vegetable", calories: 18,  carbs: 3.9,  protein: 0.9, fat: 0.2, fiber: 1.2, weight: "about 120 g",       size: "6-8 cm wide",          note: "Botanically a fruit, used as a vegetable." },
  "turnip":       { category: "Vegetable", calories: 28,  carbs: 6.4,  protein: 0.9, fat: 0.1, fiber: 1.8, weight: "about 120 g",       size: "6-8 cm wide",          note: "Mild root vegetable, low in calories." },
  "watermelon":   { category: "Fruit",     calories: 30,  carbs: 7.6,  protein: 0.6, fat: 0.2, fiber: 0.4, weight: "about 5 kg",        size: "30 cm long",           note: "Over 90% water, refreshing." },
};

export function getFruitInfo(name) {
  if (!name) return null;
  return FRUIT_INFO[String(name).toLowerCase().trim()] || null;
}

export default FRUIT_INFO;
