import { ChevronLeft, Home, Refrigerator, ScanLine, ChefHat, ShoppingCart } from "lucide-react";

export function Header({ title, subtitle, onBack, right }) {
  return (
    <header className="header">
      {onBack && (
        <button className="icon-btn" onClick={onBack} aria-label="Back">
          <ChevronLeft size={20} />
        </button>
      )}
      <div className="grow">
        <h1>{title}</h1>
        {subtitle && <p className="muted small">{subtitle}</p>}
      </div>
      {right}
    </header>
  );
}

const TABS = [
  ["home", "Home", Home],
  ["pantry", "Pantry", Refrigerator],
  ["scan", "Scan", ScanLine],
  ["recipes", "Recipes", ChefHat],
  ["list", "List", ShoppingCart],
];

export function TabBar({ active, onTab, pages }) {
  return (
    <nav className="tabbar">
      {TABS.filter(([id]) => pages[id]).map(([id, label, Icon]) => (
        <button key={id} className={active === id ? "active" : ""} onClick={() => onTab(id)}>
          <Icon size={22} strokeWidth={active === id ? 2.4 : 1.8} />
          {label}
        </button>
      ))}
    </nav>
  );
}

export function Toggle({ on, onChange, label }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={`toggle ${on ? "on" : ""}`}
      onClick={() => onChange(!on)}
    />
  );
}

export function daysLabel(days) {
  if (days < 0) return "expired";
  if (days === 0) return "today";
  if (days === 1) return "1 day";
  if (days < 7) return `${days} days`;
  if (days < 30) {
    const weeks = Math.round(days / 7);
    return weeks === 1 ? "1 wk" : `${weeks} wks`;
  }
  if (days < 365) return `${Math.round(days / 30)} mo`;
  return `${Math.round(days / 365)} yr`;
}

export function urgency(days) {
  if (days <= 1) return "urgent";
  if (days <= 3) return "soon";
  return "fresh";
}

export function DaysBadge({ days }) {
  return <span className={`badge ${urgency(days)}`}>{daysLabel(days)}</span>;
}

const EMOJI = {
  'peanut butter': '🥜', 'ice cream': '🍨', 'sweet potato': '🍠',
  milk: '🥛', yogurt: '🥛', egg: '🥚', cheese: '🧀', butter: '🧈',
  chicken: '🍗', turkey: '🍗', beef: '🥩', steak: '🥩', pork: '🥓', bacon: '🥓',
  fish: '🐟', salmon: '🐟', shrimp: '🍤', bread: '🍞', bagel: '🥯',
  rice: '🍚', pasta: '🍝', spaghetti: '🍝', apple: '🍎', banana: '🍌',
  orange: '🍊', lemon: '🍋', lime: '🍋', grape: '🍇', strawberr: '🍓',
  berr: '🫐', peach: '🍑', pear: '🍐', mango: '🥭', pineapple: '🍍',
  watermelon: '🍉', avocado: '🥑', tomato: '🍅', potato: '🥔', carrot: '🥕',
  corn: '🌽', pepper: '🫑', broccoli: '🥦', cucumber: '🥒', lettuce: '🥬',
  spinach: '🥬', kale: '🥬', onion: '🧅', garlic: '🧄', mushroom: '🍄',
  bean: '🫘', juice: '🧃', coffee: '☕', tea: '🍵', water: '💧',
  cereal: '🥣', oat: '🥣', cookie: '🍪', chocolate: '🍫', honey: '🍯', pizza: '🍕',
};

export function FoodIcon({ name }) {
  const lower = name.toLowerCase();
  const key = Object.keys(EMOJI).find((word) => lower.includes(word));
  return <span style={foodIconStyle}>{key ? EMOJI[key] : '🛒'}</span>;
}

const foodIconStyle = {
  width: 40, height: 40, borderRadius: 12, background: '#eef6f0',
  display: 'grid', placeItems: 'center', fontSize: 22, flexShrink: 0,
};