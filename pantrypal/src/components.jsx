import {
  ChevronLeft, Home, Refrigerator, ScanLine, ChefHat, ShoppingCart, Settings, Sprout,
  Apple, Banana, Beef, Carrot, Cherry, Citrus, Croissant, Drumstick, Egg, Fish, Grape, Ham,
  IceCreamCone, LeafyGreen, Milk, Pizza, Salad, Sandwich, Soup, Wheat, Cookie, Coffee, CakeSlice,
  Candy, Bean, Nut, Wine, CupSoda, Donut, Utensils, Popcorn, Shrimp, GlassWater, Droplet,
} from "lucide-react";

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
      <div className="brand">
        <span className="brand-logo"><Sprout size={20} /></span>
        PantryPal
      </div>
      {TABS.filter(([id]) => pages[id]).map(([id, label, Icon]) => (
        <button key={id} className={active === id ? "active" : ""} onClick={() => onTab(id)}>
          <Icon size={22} strokeWidth={active === id ? 2.4 : 1.8} />
          {label}
        </button>
      ))}
      {pages.settings && (
        <button className={`tab-settings ${active === "settings" ? "active" : ""}`} onClick={() => onTab("settings")}>
          <Settings size={22} strokeWidth={active === "settings" ? 2.4 : 1.8} />
          Settings
        </button>
      )}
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

const TINTS = {
  dairy: ['#e9f0fb', '#3b6fb6'],
  meat: ['#fdeceb', '#c0453a'],
  seafood: ['#e5f4f3', '#24837f'],
  produce: ['#e6f4ea', '#2a8c5a'],
  grains: ['#fbf1e0', '#b7791f'],
  sweets: ['#fbeaf1', '#c2477a'],
  drinks: ['#efebfa', '#6a4fb3'],
  seasoning: ['#f5eee8', '#8a5a3b'],
  condiments: ['#fdf0e4', '#c26a1c'],
  other: ['#eef1ee', '#6b786f'],
};

function Shaker({ size = 24, strokeWidth = 2 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5.5 10.5h13l-1.1 10a1.2 1.2 0 0 1-1.2 1H7.8a1.2 1.2 0 0 1-1.2-1z" />
      <path d="M7 10.5V7.5a5 5 0 0 1 10 0v3" />
      <path d="M9.5 6.5h.01M14.5 6.5h.01M12 4.5h.01" />
    </svg>
  );
}

const FOODS = [
  ['watermelon', Citrus, 'produce'], ['water', GlassWater, 'drinks'],
  ['extract', Droplet, 'condiments'], ['flavor', Droplet, 'condiments'], ['granola', Wheat, 'grains'], ['chip', Popcorn, 'sweets'],
  ['juice', CupSoda, 'drinks'], ['soda', CupSoda, 'drinks'], ['coffee', Coffee, 'drinks'], ['tea', Coffee, 'drinks'],
  ['wine', Wine, 'drinks'],
  ['ice cream', IceCreamCone, 'sweets'], ['cake', CakeSlice, 'sweets'], ['tiramisu', CakeSlice, 'sweets'],
  ['pie', CakeSlice, 'sweets'], ['cookie', Cookie, 'sweets'], ['donut', Donut, 'sweets'],
  ['chocolate', Candy, 'sweets'], ['candy', Candy, 'sweets'], ['popcorn', Popcorn, 'sweets'],
  ['coconut milk', Milk, 'dairy'], ['paneer', Milk, 'dairy'], ['ghee', Milk, 'dairy'], ['masala', Shaker, 'seasoning'],
  ['tofu', Bean, 'other'], ['chickpea', Bean, 'other'], ['lentil', Bean, 'other'], ['dal', Bean, 'other'],
  ['nutmeg', Shaker, 'seasoning'], ['peanut', Nut, 'other'], ['almond', Nut, 'other'], ['nut', Nut, 'other'], ['bean', Bean, 'other'],
  ['milk', Milk, 'dairy'], ['yogurt', Milk, 'dairy'], ['yoghurt', Milk, 'dairy'], ['cream', Milk, 'dairy'], ['cheese', Milk, 'dairy'], ['mozzarella', Milk, 'dairy'], ['cheddar', Milk, 'dairy'], ['parmesan', Milk, 'dairy'],
  ['butter', Milk, 'dairy'], ['egg', Egg, 'dairy'],
  ['garlic powder', Shaker, 'seasoning'], ['onion powder', Shaker, 'seasoning'], ['chili powder', Shaker, 'seasoning'],
  ['black pepper', Shaker, 'seasoning'], ['peppercorn', Shaker, 'seasoning'], ['red pepper flakes', Shaker, 'seasoning'],
  ['salt', Shaker, 'seasoning'], ['spice', Shaker, 'seasoning'], ['seasoning', Shaker, 'seasoning'], ['powder', Shaker, 'seasoning'],
  ['cumin', Shaker, 'seasoning'], ['paprika', Shaker, 'seasoning'], ['cinnamon', Shaker, 'seasoning'],
  ['oregano', Shaker, 'seasoning'], ['turmeric', Shaker, 'seasoning'], ['nutmeg', Shaker, 'seasoning'],
  ['vinegar', Droplet, 'condiments'], ['olive oil', Droplet, 'condiments'], [' oil', Droplet, 'condiments'],
  ['soy sauce', Droplet, 'condiments'], ['ketchup', Droplet, 'condiments'], ['mustard', Droplet, 'condiments'],
  ['mayo', Droplet, 'condiments'], ['dressing', Droplet, 'condiments'], ['salsa', Droplet, 'condiments'],
  ['sauce', Droplet, 'condiments'], ['syrup', Droplet, 'condiments'],
  ['chicken', Drumstick, 'meat'], ['turkey', Drumstick, 'meat'], ['beef', Beef, 'meat'], ['steak', Beef, 'meat'],
  ['pork', Ham, 'meat'], ['bacon', Ham, 'meat'], ['ham', Ham, 'meat'], ['sausage', Ham, 'meat'],
  ['shrimp', Shrimp, 'seafood'], ['salmon', Fish, 'seafood'], ['tuna', Fish, 'seafood'], ['fish', Fish, 'seafood'],
  ['apple', Apple, 'produce'], ['banana', Banana, 'produce'], ['lemon', Citrus, 'produce'], ['lime', Citrus, 'produce'],
  ['orange', Citrus, 'produce'], ['grape', Grape, 'produce'], ['cherr', Cherry, 'produce'], ['berr', Cherry, 'produce'],
  ['bok choy', LeafyGreen, 'produce'], ['jalapeno', Salad, 'produce'], ['chili', Salad, 'produce'],
  ['carrot', Carrot, 'produce'], ['potato', Carrot, 'produce'], ['spinach', LeafyGreen, 'produce'],
  ['lettuce', LeafyGreen, 'produce'], ['kale', LeafyGreen, 'produce'], ['broccoli', LeafyGreen, 'produce'],
  ['avocado', Salad, 'produce'], ['tomato', Salad, 'produce'], ['cucumber', Salad, 'produce'], ['pepper', Salad, 'produce'],
  ['scallion', LeafyGreen, 'produce'], ['green onion', LeafyGreen, 'produce'], ['cilantro', LeafyGreen, 'produce'],
  ['parsley', LeafyGreen, 'produce'], ['basil', LeafyGreen, 'produce'], ['mint', LeafyGreen, 'produce'], ['herb', LeafyGreen, 'produce'],
  ['onion', Salad, 'produce'], ['garlic', Salad, 'produce'], ['mushroom', Salad, 'produce'], ['salad', Salad, 'produce'],
  ['peach', Apple, 'produce'], ['pear', Apple, 'produce'], ['plum', Apple, 'produce'], ['melon', Citrus, 'produce'],
  ['pineapple', Citrus, 'produce'], ['mango', Citrus, 'produce'], ['pea', Bean, 'produce'], ['green bean', Bean, 'produce'],
  ['edamame', Bean, 'produce'], ['zucchini', Salad, 'produce'], ['squash', Salad, 'produce'], ['celery', LeafyGreen, 'produce'],
  ['cabbage', LeafyGreen, 'produce'], ['cauliflower', LeafyGreen, 'produce'], ['asparagus', LeafyGreen, 'produce'],
  ['vegetable', Salad, 'produce'], ['veggie', Salad, 'produce'], ['corn', Salad, 'produce'],
  ['bread', Croissant, 'grains'], ['bagel', Croissant, 'grains'], ['croissant', Croissant, 'grains'],
  ['tortilla', Sandwich, 'grains'], ['pizza', Pizza, 'grains'], ['rice', Wheat, 'grains'], ['pasta', Wheat, 'grains'],
  ['spaghetti', Wheat, 'grains'], ['oat', Wheat, 'grains'], ['cereal', Wheat, 'grains'], ['flour', Wheat, 'grains'],
  ['soup', Soup, 'other'], ['broth', Soup, 'other'],
];

export function FoodIcon({ name }) {
  const lower = name.toLowerCase();
  const match = FOODS.find(([word]) => lower.includes(word));
  const Icon = match ? match[1] : Utensils;
  const [, color] = TINTS[match ? match[2] : 'other'];
  return (
    <span style={{ ...foodIconStyle, background: `color-mix(in srgb, ${color} 13%, transparent)`, color }}>
      <Icon size={20} strokeWidth={1.9} />
    </span>
  );
}

const foodIconStyle = {
  width: 40, height: 40, borderRadius: 12,
  display: 'grid', placeItems: 'center', flexShrink: 0,
};

export function Avatar({ user }) {
  if (user.avatar.startsWith("data:")) {
    return <img src={user.avatar} alt="" style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />;
  }
  return user.avatar || user.name[0];
}