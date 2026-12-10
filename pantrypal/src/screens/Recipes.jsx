import { useState, useEffect } from 'react';
import { Globe, ChevronDown, Check, Clock, ArrowUpDown, UtensilsCrossed, Leaf, Search } from 'lucide-react';
import { Header, daysLabel } from '../components.jsx';
import { findRecipes, browseRecipes, getCuisineIds, getMealIds, getDietIds, getRecipe, hasItem } from '../mealdb.js';

export default function Recipes({ items, go, params }) {
  const toUse = params.item
    ? items.filter((i) => i.name === params.item)
    : params.names
    ? items.filter((i) => params.names.includes(i.name))
    : items;
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const saved = JSON.parse(localStorage.getItem('filters')) || {};
  const [cuisine, setCuisine] = useState(saved.cuisine || 'All');
  const [cuisineIds, setCuisineIds] = useState(null);
  const [meal, setMeal] = useState(saved.meal || 'All');
  const [mealIds, setMealIds] = useState(null);
  const [diet, setDiet] = useState(saved.diet || 'All');
  const [dietIds, setDietIds] = useState(null);
  const [sort, setSort] = useState(saved.sort || 'Expiring soon');

  useEffect(() => {
    localStorage.setItem('filters', JSON.stringify({ sort, cuisine, meal, diet }));
  }, [sort, cuisine, meal, diet]);

  const [sheet, setSheet] = useState(null);
  const [search, setSearch] = useState('');
  const [counts, setCounts] = useState({});
  const cuisines = ['All', 'American', 'Italian', 'Mexican', 'Indian', 'Chinese', 'Japanese', 'Thai', 'French'];
  const meals = ['All', 'Breakfast', 'Lunch & dinner', 'Dessert'];
  const diets = ['All', 'Vegetarian', 'Vegan', 'Non-veg'];
  const sorts = [
    { label: 'Expiring soon', hint: 'Uses the food that goes bad first' },
    { label: 'Fewest to buy', hint: 'Needs the least from the store' },
    { label: 'A to Z', hint: 'Sorted by recipe name' },
    { label: 'All recipes', hint: 'Any recipe, not just ones for your pantry' },
  ];
  const browseAll = sort === 'All recipes';
  const PAGE = 20;
  const [visible, setVisible] = useState(PAGE);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setVisible(PAGE);

    let onlyIds = cuisineIds;
    if (mealIds) onlyIds = onlyIds ? onlyIds.filter((id) => mealIds.includes(id)) : mealIds;
    if (dietIds) onlyIds = onlyIds ? onlyIds.filter((id) => dietIds.includes(id)) : dietIds;

    (browseAll ? browseRecipes(onlyIds) : findRecipes(toUse, onlyIds))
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
  }, [items, params.item, params.names, cuisineIds, mealIds, dietIds, browseAll]);

  useEffect(() => {
    if (cuisine === 'All') {
      setCuisineIds(null);
      return;
    }
    getCuisineIds(cuisine).then(setCuisineIds);
  }, [cuisine]);

  useEffect(() => {
    if (meal === 'All') {
      setMealIds(null);
      return;
    }
    getMealIds(meal).then(setMealIds);
  }, [meal]);

  useEffect(() => {
    if (diet === 'All') {
      setDietIds(null);
      return;
    }
    getDietIds(diet).then(setDietIds);
  }, [diet]);

  useEffect(() => {
    if (browseAll) return;
    recipes.forEach((recipe) => {
      if (counts[recipe.id]) return;
      getRecipe(recipe.id).then((full) => {
        const have = full.ingredients.filter((ing) => hasItem(items, ing.name)).length;
        setCounts((old) => ({ ...old, [recipe.id]: { have, total: full.ingredients.length } }));
      });
    });
  }, [recipes]);

  const sheets = {
    sort: { title: 'Sort recipes', options: sorts, value: sort, pick: setSort },
    cuisine: { title: 'Cuisine', options: cuisines, value: cuisine, pick: setCuisine },
    meal: { title: 'Meal', options: meals, value: meal, pick: setMeal },
    diet: { title: 'Diet', options: diets, value: diet, pick: setDiet },
  };
  const open = sheets[sheet];

  function pick(option) {
    open.pick(option);
    setSheet(null);
  }

  function missing(recipe) {
    const count = counts[recipe.id];
    return count ? count.total - count.have : 99;
  }

  let shown = recipes;
  if (sort === 'Fewest to buy') shown = [...recipes].sort((a, b) => missing(a) - missing(b));
  if (sort === 'A to Z' || browseAll) shown = [...recipes].sort((a, b) => a.title.localeCompare(b.title));
  if (search) shown = shown.filter((r) => r.title.toLowerCase().includes(search.toLowerCase()));
  const total = shown.length;
  shown = shown.slice(0, visible);

  let subtitle = "Based on what's in your pantry";
  if (params.item) subtitle = `Recipes with ${params.item}`;
  if (params.names) subtitle = 'Using the food that expires soonest';
  if (browseAll) subtitle = 'Browse recipes of every kind';
  let emptyText = 'No recipes found for your pantry yet.';
  if (cuisine !== 'All' || meal !== 'All' || diet !== 'All') emptyText = 'No recipes match your pantry yet. Try "All recipes" in the sort menu.';
  if (browseAll) emptyText = 'No recipes match all these filters. Try turning one off.';
  if (search) emptyText = `No recipes found for "${search}".`;

  return (
    <>
      <Header
        title="What can I cook?"
        subtitle={subtitle}
      />

      <div style={styles.searchBox}>
        <Search size={14} color="#8a918c" />
        <input
          style={styles.searchInput}
          placeholder="Search recipes…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div style={styles.filters}>
        <button className="pill dark" style={styles.pill} onClick={() => setSheet('sort')}>
          <ArrowUpDown size={14} /> {sort} <ChevronDown size={14} />
        </button>
        <button className={cuisine === 'All' ? 'pill' : 'pill dark'} style={styles.pill} onClick={() => setSheet('cuisine')}>
          <Globe size={14} /> {cuisine === 'All' ? 'Cuisine' : cuisine} <ChevronDown size={14} />
        </button>
        <button className={meal === 'All' ? 'pill' : 'pill dark'} style={styles.pill} onClick={() => setSheet('meal')}>
          <UtensilsCrossed size={14} /> {meal === 'All' ? 'Meal' : meal} <ChevronDown size={14} />
        </button>
        <button className={diet === 'All' ? 'pill' : 'pill dark'} style={styles.pill} onClick={() => setSheet('diet')}>
          <Leaf size={14} /> {diet === 'All' ? 'Diet' : diet} <ChevronDown size={14} />
        </button>
      </div>

      {loading && <p className="muted small">Finding recipes…</p>}

      {!loading && shown.length === 0 && (
        <p className="muted small">{emptyText}</p>
      )}

      <div className="recipe-grid">
      {!loading &&
        shown.map((recipe) => {
          const count = browseAll ? null : counts[recipe.id];
          return (
            <article
              key={recipe.id}
              className="card recipe-card"
              onClick={() => go('recipe', { id: recipe.id })}
            >
              <div className="recipe-photo" style={styles.photo}>
                <img src={recipe.photo} alt={recipe.title} />
                {recipe.days <= 3 && (
                  <span style={styles.badge}>
                    <Clock size={13} /> Uses {recipe.uses} · {daysLabel(recipe.days)}
                  </span>
                )}
              </div>

              <div className="recipe-body">
                <p className="bold">{recipe.title}</p>
                {count && (
                  <div style={styles.progress}>
                    <div style={styles.track}>
                      <div style={{ ...styles.fill, width: `${(count.have / count.total) * 100}%` }} />
                    </div>
                    <span className="muted small">{count.have} of {count.total} ingredients</span>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {!loading && visible < total && (
        <button className="btn" style={styles.more} onClick={() => setVisible(visible + PAGE)}>
          Load more recipes
          <span style={styles.moreCount}>{total - visible} left</span>
        </button>
      )}
      {!loading && total > PAGE && visible >= total && (
        <p className="muted small center" style={{ padding: '8px 0 4px' }}>
          You've seen all {total} recipes
        </p>
      )}

      {open && (
        <div style={styles.overlay} onClick={() => setSheet(null)}>
          <div className="card" style={styles.sheet} onClick={(e) => e.stopPropagation()}>
            <h2 style={styles.sheetTitle}>{open.title}</h2>
            {open.options.map((option) => {
              const label = typeof option === 'string' ? option : option.label;
              const picked = label === open.value;
              return (
                <button key={label} style={picked ? styles.picked : styles.option} onClick={() => pick(label)}>
                  <span style={styles.optionText}>
                    <span>{label}</span>
                    {option.hint && <span style={styles.hint}>{option.hint}</span>}
                  </span>
                  {picked && <Check size={18} />}
                </button>
              );
            })}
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
  color: 'var(--ink)',
  fontSize: 15,
  fontFamily: 'inherit',
  cursor: 'pointer',
};

const styles = {
  searchBox: { display: 'flex', alignItems: 'center', gap: 6, padding: '0 12px', borderRadius: 999, background: 'var(--chip)', flexShrink: 0 },
  searchInput: { flex: 1, border: 'none', outline: 'none', background: 'none', padding: '7px 0', fontSize: 13, fontFamily: 'inherit' },
  photo: { position: 'relative' },
  badge: {
    position: 'absolute',
    top: 10,
    left: 10,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    padding: '4px 10px',
    borderRadius: 999,
    background: 'rgba(255, 255, 255, 0.94)',
    color: 'var(--amber)',
    fontSize: 12,
    fontWeight: 600,
  },
  progress: { display: 'flex', alignItems: 'center', gap: 10 },
  track: { flex: 1, height: 5, borderRadius: 3, background: 'var(--line)', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3, background: 'var(--green)' },
  filters: { display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none', flexShrink: 0 },
  pill: { display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 11px', whiteSpace: 'nowrap', flexShrink: 0 },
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
  sheetTitle: { marginBottom: 8 },
  more: { flexShrink: 0, color: 'var(--green)' },
  moreCount: { fontSize: 13, fontWeight: 500, color: 'var(--muted)' },
  optionText: { display: 'flex', flexDirection: 'column', gap: 2, textAlign: 'left' },
  hint: { fontSize: 12, fontWeight: 400, color: 'var(--muted)' },
  option,
  picked: { ...option, background: 'var(--green-soft)', color: 'var(--green)', fontWeight: 600 },
};