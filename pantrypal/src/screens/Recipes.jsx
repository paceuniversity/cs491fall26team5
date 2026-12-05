import { useState, useEffect } from 'react';
import { Header } from '../components.jsx';
import { findRecipes } from '../mealdb.js';

export default function Recipes({ items, go, params }) {
  const toUse = params.item
    ? items.filter((i) => i.name === params.item)
    : params.names
    ? items.filter((i) => params.names.includes(i.name))
    : items;
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cuisine, setCuisine] = useState('');
  const cuisines = ['American', 'Italian', 'Mexican', 'Indian', 'Chinese', 'Japanese', 'Thai', 'French'];

  useEffect(() => {
    let active = true;
    setLoading(true);

    findRecipes(toUse)
      .then((res) => {
        if (active) setRecipes(res);
      })
      .catch(() => {
        if (active) setRecipes([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [items, params.item]);

  let subtitle = "Based on what's in your pantry";
  if (params.item) subtitle = `Recipes with ${params.item}`;

  return (
    <>
      <Header
        title="What can I cook?"
        subtitle={subtitle}
      />

      <div className="chips">
        {cuisines.map((c) => (
          <button key={c} className={c === cuisine ? 'pill small dark' : 'pill small'} onClick={() => setCuisine(c)}>
            {c}
          </button>
        ))}
      </div>

      {loading && <p className="muted small">Finding recipes…</p>}

      {!loading && recipes.length === 0 && (
        <p className="muted small">No recipes found for your pantry yet.</p>
      )}

      {!loading &&
        recipes.map((recipe) => (
          <article
            key={recipe.id}
            className="card recipe-card"
            onClick={() => go('recipe', { id: recipe.id })}
          >
            <div className="recipe-photo">
              <img src={recipe.photo} alt={recipe.title} />
            </div>

            <div className="recipe-body">
              <p className="bold">{recipe.title}</p>
              <p className="muted small meta">uses your {recipe.uses}</p>

              {recipe.days <= 3 && (
                <div className="chips">
                  <span className="pill small dark">
                    Uses food expiring soon
                  </span>
                </div>
              )}
            </div>
          </article>
        ))}
    </>
  );
}