import * as data from "./data.js";
import { TabBar } from "./components.jsx";
import Home from "./screens/Home.jsx";
import Login from "./screens/Login.jsx";
import Scan from "./screens/Scan.jsx";
import CreateAcc from "./screens/CreateAcc.jsx";
import Pantry from "./screens/Pantry.jsx";
import Recipes from "./screens/Recipes.jsx";
import RecipeDetail from "./screens/RecipeDetail.jsx";
import List from "./screens/List.jsx";
import Settings from "./screens/Settings.jsx";
import Review from "./screens/Review.jsx";
import { auth } from "./firebase.js";
import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "./firebase.js";
const TAB_FOR = {
  home: "home", pantry: "pantry", item: "pantry", scan: "scan",
  recipes: "recipes", recipe: "recipes", list: "list", settings: "settings",
};

const screens = {
    home: Home,
    login: Login,
    scan: Scan,
    signup: CreateAcc,
    pantry: Pantry,
    recipes: Recipes,
    recipe: RecipeDetail,
    list: List,
    review: Review,
    settings: Settings,
  };


function newId() {
  return Date.now() + "-" + Math.random().toString(36).slice(2);
}

function dateIn(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

function daysUntil(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(date + "T00:00") - today) / 86400000);
}

function withExpiry(item) {
  const expires = item.expires || dateIn(item.days ?? 7);
  return { ...item, expires, days: daysUntil(expires) };
}

export default function App() {
  const lastPage = JSON.parse(localStorage.getItem("page"));
  const [stack, setStack] = useState(lastPage || [{ name: "login" }]);
  useEffect(() => {
    localStorage.setItem("page", JSON.stringify(stack));
  }, [stack]);
  const screen = stack[stack.length - 1];
  const go = (name, params = {}) => screens[name] && setStack([...stack, { name, params }]);
  const back = () => setStack(stack.length > 1 ? stack.slice(0, -1) : [{ name: "home" }]);
  const switchTab = (name) => screens[name] && setStack([{ name }]);

  const [items, setItems] = useState([]);
  const [list, setList] = useState([]);
  const [allergies, setAllergies] = useState(["Peanuts"]);
  const [loaded, setLoaded] = useState(false);
  const [rescued, setRescued] = useState([]);
  const [userName, setUserName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [dark, setDark] = useState(localStorage.getItem("theme") === "dark");

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

    useEffect(() => {
    onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setStack([{ name: "login" }]);
        return;
      }
      setUserName(user.displayName || user.email.split("@")[0]);
      setStack((current) => (current[0].name === "login" ? [{ name: "home" }] : current));
      const saved = await getDoc(doc(db, "users", user.uid));
      if (saved.exists()) {
        setItems((saved.data().items || []).map((i) => ({ ...withExpiry(i), id: newId() })));
        setRescued(saved.data().rescued || []);
        setList(saved.data().list || []);
        setAvatar(saved.data().avatar || "");
      }
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) {
      setDoc(doc(db, "users", auth.currentUser.uid), { items, rescued, list, avatar })
        .catch((err) => console.log("Save failed:", err));
    }
  }, [items, rescued, list, avatar]);
  const addItems = (newItems) => {
    const added = newItems.map((i) => ({ fresh: 100, ...withExpiry(i), id: newId() }));
    setItems([...items, ...added]);
    return added;
  };
  const updateItem = (id, changes) =>
    setItems(items.map((i) => {
      if (i.id !== id) return i;
      const updated = { ...i, ...changes };
      if (changes.days !== undefined && !changes.expires) updated.expires = dateIn(changes.days);
      return withExpiry(updated);
    }));
  const removeItem = (id) => setItems(items.filter((i) => i.id !== id));
  const removeItems = (ids) => setItems(items.filter((i) => !ids.includes(i.id)));
  const markUsed = (id) => {
    const item = items.find((i) => i.id === id);
    setItems(items.filter((i) => i.id !== id));
    if (item.days >= 0) setRescued([...rescued, new Date().toISOString()]);
  };
  const addToList = (name, note = "", section = "mine") => {
    if (list.some((i) => i.name === name && !i.done)) return;
    setList((current) => [...current, { id: newId(), name, note, section, done: false }]);
  };

  const app = {
    params: screen.params || {},
    go, back, switchTab,
    user: { name: userName || auth.currentUser?.displayName || auth.currentUser?.email?.split("@")[0] || "there", avatar },
    setUserName, setAvatar, dark, setDark,
    items, addItems, updateItem, removeItem, removeItems, markUsed, rescued,
    list, setList, addToList,
    allergies, setAllergies,
    recipes: data.recipes, runningLow: [], scannedItems: data.scannedItems,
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