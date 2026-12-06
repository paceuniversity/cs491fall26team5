const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

async function fetchMealsByIngredient(ingredient) {
  const response = await fetch(`${BASE_URL}/filter.php?i=${encodeURIComponent(ingredient)}`);
  if (!response.ok) return [];
  const data = await response.json();
  return data.meals || [];
}

function namesToTry(name) {
  const words = name.toLowerCase().split(',')[0].trim().split(' ');
  return [words.join('_'), words.slice(1).join('_'), ...words].filter(Boolean);
}

export async function findRecipes(pantryItems, onlyIds) {
  const expiringSoon = [...pantryItems]
    .sort((a, b) => a.days - b.days)
    .slice(0, 4);

  const recipes = [];
  const seenIds = new Set();

  for (const item of expiringSoon) {
    let meals = [];
    for (const name of namesToTry(item.name)) {
      meals = await fetchMealsByIngredient(name);
      if (meals.length > 0) break;
    }

    if (onlyIds) meals = meals.filter((meal) => onlyIds.includes(meal.idMeal));

    for (const meal of meals.slice(0, 3)) {
      if (seenIds.has(meal.idMeal)) continue;

      seenIds.add(meal.idMeal);
      recipes.push({
        id: meal.idMeal,
        title: meal.strMeal,
        photo: meal.strMealThumb,
        uses: item.name,
        days: item.days,
      });
    }
  }

  return recipes;
}

export async function getRecipe(id) {
  const response = await fetch(`${BASE_URL}/lookup.php?i=${id}`);
  const data = await response.json();
  const meal = data.meals[0];

  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const rawName = meal['strIngredient' + i];
    if (rawName && rawName.trim()) {
      ingredients.push({
        name: rawName.trim(),
        amount: (meal['strMeasure' + i] || '').trim(),
      });
    }
  }

  const steps = meal.strInstructions
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 3 && !/^step \d+$/i.test(line));

  return {
    id: meal.idMeal,
    title: meal.strMeal,
    photo: meal.strMealThumb,
    ingredients,
    steps,
  };
}

async function getIds(query) {
  const response = await fetch(`${BASE_URL}/filter.php?${query}`);
  const data = await response.json();
  const meals = data.meals || [];
  return meals.map((meal) => meal.idMeal);
}

export function getCuisineIds(cuisine) {
  return getIds(`a=${cuisine}`);
}

const MEAL_TYPES = {
  Breakfast: ['Breakfast'],
  'Lunch & dinner': ['Beef', 'Chicken', 'Lamb', 'Pork', 'Seafood', 'Pasta', 'Vegetarian', 'Goat'],
  Dessert: ['Dessert'],
};

export async function getMealIds(meal) {
  const lists = await Promise.all(MEAL_TYPES[meal].map((category) => getIds(`c=${category}`)));
  return lists.flat();
}

export function hasItem(items, name) {
  const target = name.toLowerCase();
  return items.some((item) => {
    const have = item.name.toLowerCase();
    return have.includes(target) || target.includes(have);
  });
}
