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

async function mealsForItem(item) {
  for (const name of namesToTry(item.name)) {
    const meals = await fetchMealsByIngredient(name);
    if (meals.length > 0) return meals;
  }
  return [];
}

export async function findRecipes(pantryItems, onlyIds) {
  const fresh = pantryItems.filter((item) => item.days >= 0);
  const lists = await Promise.all(fresh.map(mealsForItem));

  const found = {};
  fresh.forEach((item, i) => {
    let meals = lists[i];
    if (onlyIds) meals = meals.filter((meal) => onlyIds.includes(meal.idMeal));

    for (const meal of meals) {
      const recipe = found[meal.idMeal];
      if (!recipe) {
        found[meal.idMeal] = { id: meal.idMeal, title: meal.strMeal, photo: meal.strMealThumb, uses: item.name, days: item.days, matches: 1 };
      } else {
        recipe.matches += 1;
        if (item.days < recipe.days) {
          recipe.uses = item.name;
          recipe.days = item.days;
        }
      }
    }
  });

  const best = (a, b) => b.matches - a.matches || a.days - b.days;
  const picked = new Set();

  fresh.forEach((item, i) => {
    const top = lists[i].map((meal) => found[meal.idMeal]).filter(Boolean).sort(best)[0];
    if (top) picked.add(top);
  });

  const rest = Object.values(found).filter((recipe) => !picked.has(recipe)).sort(best);
  const extra = rest.slice(0, Math.max(0, 30 - picked.size));
  return [...picked, ...extra].sort(best);
}

let allMeals = null;

export async function browseRecipes(onlyIds) {
  if (!allMeals) allMeals = await loadAllMeals();
  const meals = onlyIds ? allMeals.filter((meal) => onlyIds.includes(meal.id)) : allMeals;
  return [...meals].sort((a, b) => a.title.localeCompare(b.title));
}

async function loadAllMeals() {
  const listResponse = await fetch(`${BASE_URL}/list.php?c=list`);
  const listData = await listResponse.json();
  const categories = (listData.meals || []).map((c) => c.strCategory);

  const lists = await Promise.all(
    categories.map(async (category) => {
      const response = await fetch(`${BASE_URL}/filter.php?c=${category}`);
      if (!response.ok) return [];
      const data = await response.json();
      return data.meals || [];
    })
  );

  const seen = new Set();
  return lists
    .flat()
    .filter((meal) => (seen.has(meal.idMeal) ? false : seen.add(meal.idMeal)))
    .map((meal) => ({
      id: meal.idMeal,
      title: meal.strMeal,
      photo: meal.strMealThumb,
      uses: '',
      days: 99,
    }));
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
  if (!response.ok) return [];
  const data = await response.json();
  const meals = data.meals || [];
  return meals.map((meal) => meal.idMeal);
}

const COUNTRIES = {
  American: 'United States', Italian: 'Italy', Mexican: 'Mexico', Indian: 'India',
  Chinese: 'China', Japanese: 'Japan', Thai: 'Thailand', French: 'France',
};

export async function getCuisineIds(cuisine) {
  const ids = await getIds(`a=${cuisine}`);
  if (ids.length > 0) return ids;
  return getIds(`a=${encodeURIComponent(COUNTRIES[cuisine])}`);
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