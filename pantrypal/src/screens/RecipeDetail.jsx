import { useState, useEffect } from 'react';
import { Check } from 'lucide-react';
import { Header } from '../components.jsx';
import { getRecipe } from '../mealdb.js';

export default function RecipeDetail({ items, params, back, addToList }) {
  const [recipe, setRecipe] = useState(null);
  const [failed, setFailed] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    getRecipe(params.id)
      .then((res) => setRecipe(res))
      .catch(() => setFailed(true));
  }, [params.id]);

  const inPantry = (name) => {
    const target = name.toLowerCase();
    return items.some((item) => {
      const have = item.name.toLowerCase();
      return have.includes(target) || target.includes(have);
    });
  };

  if (failed) {
    return (
      <>
        <Header title="Recipe" onBack={back} />
        <p className="muted small">Couldn't load this recipe. Try again later.</p>
      </>
    );
  }

  if (!recipe) {
    return (
      <>
        <Header title="Recipe" onBack={back} />
        <p className="muted small">Loading recipe…</p>
      </>
    );
  }

  const missing = recipe.ingredients.filter((ing) => !inPantry(ing.name));
  const missingNames = missing.map((ing) => ing.name).join(', ');
  const addMissing = () => {
    missing.forEach((ing) => addToList(ing.name, recipe.title, 'recipes'));
    setAdded(true);
  };

  return (
    <>
      <Header title={recipe.title} onBack={back} />

      <div className="recipe-photo">
        <img src={recipe.photo} alt={recipe.title} />
      </div>

      <p className="section-title">INGREDIENTS</p>
      {missing.length > 0 && <p className="muted small">Missing: {missingNames}</p>}
      {recipe.ingredients.map((ing) => (
        <div key={ing.name} className="row">
          {inPantry(ing.name) ? <Check size={16} /> : <span className="pill small">missing</span>}
          <span className="grow">{ing.name}</span>
          <span className="muted small">{ing.amount}</span>
        </div>
      ))}

      {missing.length > 0 && (
        <button className="link" onClick={addMissing} disabled={added}>
          {added ? 'Added to shopping list' : '+ Add missing to shopping list'}
        </button>
      )}

      <p className="section-title">STEPS</p>
      {recipe.steps.map((step, i) => (
        <div key={i} className="row">
          <span className="step-num">{i + 1}</span>
          <span>{step}</span>
        </div>
      ))}
    </>
  );
}