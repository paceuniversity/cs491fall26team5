import { useState, useEffect } from "react";
import { Header } from "../components.jsx";
import { findRecipes } from "../mealdb.js";

export default function Recipes({ items }) {
  const [recipes, setRecipes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    findRecipes(items)
      .then((results) => {
        if (isMounted) setRecipes(results);
      })
      .catch(() => {
        if (isMounted) setRecipes([]);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [items]);

  const hasRecipes = !isLoading && recipes.length > 0;
  const isEmpty = !isLoading && recipes.length === 0;

  return (
    <>
      <Header
        title="What can I cook?"
        subtitle="Based on what's in your pantry"
      />

      {isLoading && <p className="muted small">Finding recipes…</p>}

      {isEmpty && (
        <p className="muted small">No recipes found for your pantry yet.</p>
      )}

      {hasRecipes &&
        recipes.map((recipe) => (
          <article key={recipe.id} className="card recipe-card">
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