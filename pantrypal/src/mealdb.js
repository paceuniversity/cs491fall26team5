const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

async function getMeals(path, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const response = await fetch(`${BASE_URL}/${path}`);
      if (response.ok) {
        const data = await response.json();
        return data.meals || [];
      }
    } catch {
      console.log('Retrying', path);
    }
    await new Promise((done) => setTimeout(done, 800 * (i + 1)));
  }
  return [];
}

function fetchMealsByIngredient(ingredient) {
  return getMeals(`filter.php?i=${encodeURIComponent(ingredient)}`);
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

const byCategory = {};

export async function browseRecipes(onlyIds) {
  const allMeals = await loadAllMeals();
  const meals = onlyIds ? allMeals.filter((meal) => onlyIds.includes(meal.id)) : allMeals;
  return [...meals].sort((a, b) => a.title.localeCompare(b.title));
}

async function loadAllMeals() {
  const categories = (await getMeals('list.php?c=list')).map((c) => c.strCategory);

  for (const category of categories) {
    if (byCategory[category]) continue;
    const meals = await getMeals(`filter.php?c=${category}`);
    if (meals.length > 0) byCategory[category] = meals;
  }

  const seen = new Set();
  return Object.values(byCategory)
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
  const meals = await getMeals(`lookup.php?i=${id}`);
  const meal = meals[0];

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

  const steps = (meal.strInstructions || '')
    .split(/\r?\n|\r/)
    .map((line) => line.trim())
    .filter((line) => line.length > 3 && !/^step \d+$/i.test(line));

  return {
    id: meal.idMeal,
    title: meal.strMeal,
    photo: meal.strMealThumb,
    ingredients,
    steps,
    link: meal.strSource || meal.strYoutube || `https://www.google.com/search?q=${encodeURIComponent(meal.strMeal + ' recipe')}`,
  };
}

async function getIds(query) {
  const meals = await getMeals(`filter.php?${query}`);
  return meals.map((meal) => meal.idMeal);
}

const COUNTRIES = {
  American: 'United States', Italian: 'Italy', Mexican: 'Mexico', Indian: 'India',
  Chinese: 'China', Japanese: 'Japan', Thai: 'Thailand', French: 'France',
};

export async function getCuisineIds(cuisine) {
  const byName = await getIds(`a=${cuisine}`);
  const byCountry = await getIds(`a=${encodeURIComponent(COUNTRIES[cuisine])}`);
  return [...byName, ...byCountry];
}

const MEAL_TYPES = {
  Breakfast: ['Breakfast'],
  'Lunch & dinner': ['Beef', 'Chicken', 'Lamb', 'Pork', 'Seafood', 'Pasta', 'Vegetarian', 'Goat'],
  Dessert: ['Dessert'],
};

const DIETS = {
  Vegetarian: ['Vegetarian', 'Vegan'],
  Vegan: ['Vegan'],
  'Non-veg': ['Beef', 'Chicken', 'Lamb', 'Pork', 'Seafood', 'Goat'],
};

export async function getDietIds(diet) {
  const lists = await Promise.all(DIETS[diet].map((category) => getIds(`c=${category}`)));
  return lists.flat();
}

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