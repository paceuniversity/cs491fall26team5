import { useState } from "react";
import { Check, Clock, UtensilsCrossed } from "lucide-react";
import { Header } from "../components.jsx";

export default function RecipeDetail({ recipes, items, params, back, addToList }) {
  const [added, setAdded] = useState(false);

  const recipe = recipes.find((r) => r.id === params.id);
  if (!recipe) return null;

  function hasIngredient(name) {
    const target = name.toLowerCase();
    for (let i = 0; i < items.length; i++) {
      if (items[i].name.toLowerCase().includes(target)) {
        return true;
      }
    }
    return false;
  }

  const missing = [];
  for (let i = 0; i < recipe.ingredients.length; i++) {
    const ing = recipe.ingredients[i];
    if (!hasIngredient(ing.name)) {
      missing.push(ing);
    }
  }

  function handleAddMissing() {
    for (let i = 0; i < missing.length; i++) {
      addToList(missing[i].name, recipe.shortName, "recipes");
    }
    setAdded(true);
  }

  return (
    <>
      <Header title={recipe.title} onBack={back} />

      <div className="recipe-photo">
        <UtensilsCrossed size={40} />
      </div>

      <p className="muted small meta">
        <Clock size={14} /> {recipe.minutes} min · {recipe.level}
      </p>

      <p className="section-title">INGREDIENTS</p>
      {recipe.ingredients.map((ing) => {
        const inPantry = hasIngredient(ing.name);
        return (
          <div key={ing.name} className="row">
            {inPantry ? <Check size={16} /> : <span className="pill small">missing</span>}
            <span className="grow">{ing.name}</span>
          </div>
        );
      })}

      {missing.length > 0 && (
        <button className="link" onClick={handleAddMissing} disabled={added}>
          {added ? "Added to shopping list" : "+ Add missing to shopping list"}
        </button>
      )}

      <p className="section-title">STEPS</p>
      {recipe.steps.map((step, index) => (
        <div key={index} className="row">
          <span className="step-num">{index + 1}</span>
          <span>{step}</span>
        </div>
      ))}
    </>
  );
}
