export const user = { name: "Lisa", email: "lisa@email.com" };

export const pantryItems = [
  { id: 1, name: "Greek yogurt", place: "Fridge", days: 1, fresh: 78 },
  { id: 2, name: "Lettuce", place: "Fridge", days: 2, fresh: 50 },
  { id: 3, name: "Chicken breast", place: "Fridge", days: 3, fresh: 100 },
  { id: 4, name: "Milk, 2%", place: "Fridge", days: 6, fresh: 50, note: "½ left", left: "½" },
  { id: 5, name: "Eggs", place: "Fridge", days: 14, fresh: 18, note: "2 left · running low" },
  { id: 6, name: "Frozen peas", place: "Freezer", days: 90, fresh: 60 },
  { id: 7, name: "Jasmine rice", place: "Pantry", days: 365, fresh: 95 },
];

export const runningLow = [
  { name: "Eggs", note: "2 left" },
  { name: "Milk", note: "¼ carton" },
];

export const scannedItems = [
  { code: "CHKN BRST BNLS", name: "Chicken breast", place: "Fridge", days: 3, lasts: "~3 days" },
  { code: "GRK YOG PLN", name: "Greek yogurt, plain", place: "Fridge", days: 10, lasts: "~10 days" },
  { code: "ORG BBY SPNCH", name: "Baby spinach", place: "Fridge", days: 5, lasts: "~5 days" },
  { code: "BANANAS EA x6", name: "Bananas · 6", place: "Counter", days: 5, lasts: "~5 days" },
  { code: "JSMN RICE 2LB", name: "Jasmine rice", place: "Pantry", days: 365, lasts: "~1 year" },
  { code: "TJ ?? FRZ   3.49", name: "", place: "Freezer", days: 90 },
];

export const recipes = [
  {
    id: 1,
    title: "Chicken & spinach yogurt wraps",
    shortName: "Chicken wraps",
    minutes: 15,
    level: "Easy",
    summary: "uses 4 of your items",
    tags: [{ text: "uses yogurt (1 day)", dark: true }, { text: "missing: tortillas" }],
    vegetarian: false,
    ingredients: [
      { name: "Chicken breast", qty: 1, unit: "", have: true },
      { name: "Greek yogurt", qty: 0.5, unit: "cup", have: true },
      { name: "Baby spinach", qty: 1, unit: "cup", have: true },
      { name: "Tortillas", qty: 2, unit: "", have: false, swap: "lettuce leaves (you have them) or pita" },
    ],
    steps: [
      "Slice the chicken breast into thin strips and season with salt, pepper and a pinch of paprika.",
      "Cook the chicken in a pan with a little oil over medium heat for 6 to 7 minutes until cooked through.",
      "Mix ½ cup Greek yogurt with a squeeze of lemon, salt and a little garlic to make the sauce.",
      "Warm the tortillas in a dry pan for about 20 seconds on each side.",
      "Spread the yogurt sauce on each tortilla, then add a handful of spinach and the chicken.",
      "Roll up tightly, cut in half and serve.",
    ],
  },
  {
    id: 2,
    title: "Lemon chicken rice bowl",
    shortName: "Rice bowl",
    minutes: 25,
    level: "Easy",
    summary: "everything is in your pantry",
    tags: [{ text: "uses chicken (3 days)", dark: true }],
    vegetarian: false,
    ingredients: [
      { name: "Chicken breast", qty: 1, unit: "", have: true },
      { name: "Jasmine rice", qty: 1, unit: "cup", have: true },
    ],
    steps: [
      "Rinse 1 cup jasmine rice, then cook it with 1½ cups water on low heat for 15 minutes with the lid on.",
      "Cut the chicken breast into bite-size pieces and season with salt, pepper and lemon zest.",
      "Cook the chicken in a hot pan with oil for 6 to 8 minutes until golden.",
      "Squeeze lemon juice over the chicken in the last minute of cooking.",
      "Fluff the rice with a fork and divide it into bowls.",
      "Add the chicken on top and pour any pan juices over it.",
    ],
  },
  {
    id: 3,
    title: "Garden salad",
    shortName: "Salad",
    minutes: 10,
    level: "Easy",
    summary: "uses lettuce (2 days)",
    tags: [],
    vegetarian: true,
    small: true,
    ingredients: [{ name: "Lettuce", qty: 1, unit: "head", have: true }],
    steps: [
      "Wash the lettuce leaves in cold water and dry them well.",
      "Tear or chop the lettuce into bite-size pieces.",
      "Whisk 2 tbsp olive oil, 1 tbsp lemon juice or vinegar, salt and pepper for the dressing.",
      "Toss the lettuce with the dressing right before eating so it stays crisp.",
      "Add any extra veggies you have, like cucumber or tomato.",
    ],
  },
];

export const shoppingList = [
  { id: 1, name: "Eggs", note: "usually 12", section: "ranOut", done: false },
  { id: 2, name: "Milk, 2%", note: "1 carton", section: "ranOut", done: false },
  { id: 3, name: "Tortillas", note: "Chicken wraps", section: "recipes", done: false },
  { id: 4, name: "Coffee", note: "", section: "mine", done: false },
  { id: 5, name: "Bananas", note: "", section: "mine", done: true },
];
