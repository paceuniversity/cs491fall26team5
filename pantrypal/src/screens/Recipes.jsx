import { useState, useEffect } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { Header } from '../components.jsx';
import { findRecipes, getCuisineIds } from '../mealdb.js';

export default function Recipes({ items, go, params }) {
  const toUse = params.item
    ? items.filter((i) => i.name === params.item)
    : params.names
    ? items.filter((i) => params.names.includes(i.name))
    : items;
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cuisine, setCuisine] = useState('All');
  const [cuisineIds, setCuisineIds] = useState(null);
  const [showCuisines, setShowCuisines] = useState(false);
  const cuisines = ['All', 'American', 'Italian', 'Mexican', 'Indian', 'Chinese', 'Japanese', 'Thai', 'French'];

  useEffect(() => {
    let active = true;
    setLoading(true);

    findRecipes(toUse, cuisineIds)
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
  }, [items, params.item, cuisineIds]);

  useEffect(() => {
    if (cuisine === 'All') {
      setCuisineIds(null);
      return;
    }
    getCuisineIds(cuisine).then(setCuisineIds);
  }, [cuisine]);

  function pickCuisine(c) {
    setCuisine(c);
    setShowCuisines(false);
  }

  let subtitle = "Based on what's in your pantry";
  if (params.item) subtitle = `Recipes with ${params.item}`;
  let emptyText = 'No recipes found for your pantry yet.';
  if (cuisine !== 'All') emptyText = `No ${cuisine} recipes with your pantry yet.`;

  return (
    <>
      <Header
        title="What can I cook?"
        subtitle={subtitle}
      />

      <div className="chips">
        <button className="pill dark" style={styles.pill} onClick={() => setShowCuisines(true)}>
          <Globe size={14} /> {cuisine === 'All' ? 'Cuisine' : cuisine} <ChevronDown size={14} />
        </button>
      </div>

      {loading && <p className="muted small">Finding recipes…</p>}

      {!loading && recipes.length === 0 && (
        <p className="muted small">{emptyText}</p>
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

      {showCuisines && (
        <div style={styles.overlay} onClick={() => setShowCuisines(false)}>
          <div className="card" style={styles.sheet} onClick={(e) => e.stopPropagation()}>
            <h2>Cuisine</h2>
            {cuisines.map((c) => (
              <button key={c} style={c === cuisine ? styles.picked : styles.option} onClick={() => pickCuisine(c)}>
                {c}
                {c === cuisine && <Check size={18} />}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

const option = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '12px 14px',
  border: 'none',
  borderRadius: 12,
  background: 'none',
  fontSize: 15,
  fontFamily: 'inherit',
  cursor: 'pointer',
};

const styles = {
  pill: { display: 'inline-flex', alignItems: 'center', gap: 6 },
  overlay: {
    position: 'absolute',
    inset: 0,
    background: 'rgba(0, 0, 0, 0.4)',
    display: 'flex',
    alignItems: 'flex-end',
    zIndex: 100,
  },
  sheet: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    padding: 20,
    borderRadius: '20px 20px 0 0',
    animation: 'slideUp 0.25s ease-out',
  },
  option,
  picked: { ...option, background: 'var(--green-soft)', color: 'var(--green)', fontWeight: 600 },
};
