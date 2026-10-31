import { useState } from "react";
import * as data from "./data.js";
import { TabBar } from "./components.jsx";
import Home from "./screens/Home.jsx";
import ScanReceipt from "./screens/ScanReceipt.jsx";
import Login from "./screens/Login.jsx";
import Scan from "./screens/Scan.jsx";

const TAB_FOR = {
  home: "home", pantry: "pantry", item: "pantry", scan: "scan",
  recipes: "recipes", recipe: "recipes", list: "list",
};

const screens = {
  home: Home,
    scan: ScanReceipt,
    login: Login,
    scan: Scan,
  };


let nextId = 100;

export default function App() {
  const [stack, setStack] = useState([{ name: "login" }]);
  const screen = stack[stack.length - 1];
  const go = (name, params = {}) => screens[name] && setStack([...stack, { name, params }]);
  const back = () => setStack(stack.length > 1 ? stack.slice(0, -1) : [{ name: "home" }]);
  const switchTab = (name) => screens[name] && setStack([{ name }]);

  const [items, setItems] = useState(data.pantryItems);
  const [list, setList] = useState(data.shoppingList);
  const [allergies, setAllergies] = useState(["Peanuts"]);

  const addItems = (newItems) => {
    const added = newItems.map((i) => ({ fresh: 100, ...i, id: nextId++ }));
    setItems([...items, ...added]);
    return added;
  };
  const updateItem = (id, changes) =>
    setItems(items.map((i) => (i.id === id ? { ...i, ...changes } : i)));
  const removeItem = (id) => setItems(items.filter((i) => i.id !== id));

  const addToList = (name, note = "", section = "mine") => {
    if (list.some((i) => i.name === name && !i.done)) return;
    setList((current) => [...current, { id: nextId++, name, note, section, done: false }]);
  };

  const app = {
    params: screen.params || {},
    go, back, switchTab,
    user: data.user, items, addItems, updateItem, removeItem,
    list, setList, addToList,
    allergies, setAllergies,
    recipes: data.recipes, runningLow: data.runningLow, scannedItems: data.scannedItems,
  };

  const Screen = screens[screen.name];
  const tab = TAB_FOR[screen.name];

  return (
    <div className="phone">
      <main className="screen" key={stack.length}>
        <Screen {...app} />
      </main>
      {tab && <TabBar active={tab} onTab={switchTab} pages={screens} />}
    </div>
  );
}
