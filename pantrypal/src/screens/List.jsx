import { Plus, ScanLine } from "lucide-react";
import { Header, FoodIcon, DaysBadge } from "../components.jsx";

export default function List({ list }) {
  return (
    <div className="list">
      <Header title="Shopping List" subtitle={`${list.length} items`} />

      <section className="card">
        {list.map((item) => (
          <div key={item.id} className="row item-row">
            <FoodIcon name={item.name} />
            <span className="grow">{item.name}</span>
          </div>
        ))}
      </section>

      <button className="btn dark">
        <Plus size={20} /> Add items
      </button>
      <button className="btn">
        <ScanLine size={20} /> Remove items
      </button>
    </div>
  );
}