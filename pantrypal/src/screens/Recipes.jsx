import { Clock, UtensilsCrossed } from "lucide-react";
import { Header } from "../components.jsx";

export default function Recipes({ recipes, items, go }) {
  function have(name) {
    const target = name.toLowerCase();
    return items.some((item) => item.name.toLowerCase().includes(target));
  }

  function soonest(recipe) {
    let minDays = 999;

    for (const ing of recipe.ingredients) {
      const target = ing.name.toLowerCase();

      for (const item of items) {
        if (item.name.toLowerCase().includes(target) && item.days < minDays) {
          minDays = item.days;
        }
      }
    }

    return minDays;
  }

  const sorted = [...recipes].sort((a, b) => soonest(a) - soonest(b));

  return (
    <>
      <Header
        title="What can I cook?"
        subtitle="Based on what's in your pantry"
      />

      {sorted.map((recipe) => {
        const missing = recipe.ingredients.filter((ing) => !have(ing.name));
        const using = recipe.ingredients.length - missing.length;

        return (
          <article key={recipe.id} className="card recipe-card" onClick={() => go("recipe", { id: recipe.id })}>
            <div className="recipe-photo">
              <UtensilsCrossed size={34} />
            </div>

            <div className="recipe-body">
              <p className="bold">{recipe.title}</p>
              <p className="muted small meta">
                <Clock size={14} /> {recipe.minutes} min · uses {using} of your
                items
              </p>

              <div className="chips">
                {soonest(recipe) <= 3 && (
                  <span className="pill small dark">Uses food expiring soon</span>
                )}
                {missing.length === 0 ? (
                  <span className="pill small dark">You have everything</span>
                ) : (
                  missing.map((ing) => (
                    <span key={ing.name} className="pill small">
                      missing: {ing.name}
                    </span>
                  ))
                )}
              </div>
            </div>
          </article>
        );
      })}
    </>
  );
}
