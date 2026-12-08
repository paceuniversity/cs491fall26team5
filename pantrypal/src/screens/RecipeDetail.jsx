import { useState, useEffect } from 'react';
import { Check, Share } from 'lucide-react';
import { Header } from '../components.jsx';
import { getRecipe, hasItem } from '../mealdb.js';
import { suggestSwaps, writeSteps } from '../ai.js';

export default function RecipeDetail({ items, params, back, addToList }) {
  const [recipe, setRecipe] = useState(null);
  const [failed, setFailed] = useState(false);
  const [added, setAdded] = useState(false);
  const [swaps, setSwaps] = useState({});
  const [finding, setFinding] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    getRecipe(params.id)
      .then(async (res) => {
        setRecipe(res);
        if (res.steps.length > 0) return;
        const names = res.ingredients.map((ing) => `${ing.amount} ${ing.name}`).join(', ');
        try {
          const steps = await writeSteps(res.title, names);
          setRecipe({ ...res, steps, stepsByAI: true });
        } catch {
          setRecipe({ ...res, noSteps: true });
        }
      })
      .catch(() => setFailed(true));
  }, [params.id]);

  const inPantry = (name) => hasItem(items, name);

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

  async function shareRecipe() {
    const ingredients = recipe.ingredients.map((ing) => `- ${ing.amount} ${ing.name}`).join('\n');
    const steps = recipe.steps.map((step, i) => `${i + 1}. ${step}`).join('\n');
    const text = `${recipe.title}\n\nIngredients:\n${ingredients}\n\nSteps:\n${steps}\n\nShared from PantryPal`;

    if (navigator.share) {
      try {
        await navigator.share({ title: recipe.title, text });
      } catch {}
    } else {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    }
  }

  const swapFor = (name) => swaps[name.toLowerCase()];

  async function findSwaps() {
    setFinding(true);
    try {
      const pantryNames = items.map((item) => item.name).join(', ');
      const list = await suggestSwaps(missingNames, pantryNames);
      const found = {};
      list.forEach((swap) => {
        found[swap.missing.toLowerCase()] = swap.swap;
      });
      setSwaps(found);
    } catch {
      setSwaps({});
    }
    setFinding(false);
  }

  return (
    <>
      <Header
        title={recipe.title}
        onBack={back}
        right={
          <button className="icon-btn" onClick={shareRecipe} aria-label="Share recipe">
            {copied ? <Check size={20} /> : <Share size={20} />}
          </button>
        }
      />

      <div className="recipe-photo">
        <img src={recipe.photo} alt={recipe.title} />
      </div>

      <p className="section-title">INGREDIENTS</p>
      {missing.length > 0 && <p className="muted small">Missing: {missingNames}</p>}
      {recipe.ingredients.map((ing) => (
        <div key={ing.name} className="row">
          {inPantry(ing.name) ? <Check size={16} /> : <span className="pill small">missing</span>}
          <span className="grow">
            {ing.name}
            {swapFor(ing.name) && <span style={styles.swap}>try {swapFor(ing.name)}</span>}
          </span>
          <span className="muted small">{ing.amount}</span>
        </div>
      ))}

      {missing.length > 0 && (
        <button className="link" onClick={addMissing} disabled={added}>
          {added ? 'Added to shopping list' : '+ Add missing to shopping list'}
        </button>
      )}

      {missing.length > 0 && (
        <button style={styles.swapButton} onClick={findSwaps} disabled={finding}>
          {finding ? 'Finding swaps…' : 'Suggest swaps for missing items'}
        </button>
      )}

      <p className="section-title">STEPS</p>
      {recipe.steps.length === 0 && !recipe.noSteps && <p className="muted small">Writing the steps…</p>}
      {recipe.noSteps && (
        <a className="link" href={recipe.link} target="_blank" rel="noreferrer">See the full recipe online</a>
      )}
      {recipe.stepsByAI && <p className="small" style={{ color: '#6a4fb3' }}>These steps were written by AI, so check them as you cook.</p>}
      {recipe.steps.map((step, i) => (
        <div key={i} className="row">
          <span className="step-num">{i + 1}</span>
          <span>{step}</span>
        </div>
      ))}
    </>
  );
}

const styles = {
  swapButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: '12px 16px',
    border: 'none',
    borderRadius: 14,
    background: '#efebfa',
    color: '#6a4fb3',
    fontSize: 15,
    fontWeight: 600,
    fontFamily: 'inherit',
    cursor: 'pointer',
  },
  swap: {
    display: 'block',
    width: 'fit-content',
    marginTop: 4,
    padding: '2px 10px',
    borderRadius: 999,
    background: '#efebfa',
    color: '#6a4fb3',
    fontSize: 13,
    fontWeight: 600,
  },
};
