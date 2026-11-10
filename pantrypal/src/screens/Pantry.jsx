import { Plus, ScanLine } from "lucide-react";
import { Header, FoodIcon, DaysBadge } from "../components.jsx";

export default function Pantry({ items }) {
  return (
    <div className="pantry">
      <Header title="My pantry" subtitle={`${items.length} items`} />

      <section className="card">
        {items.map((item) => (
          <div key={item.id} className="row item-row">
            <FoodIcon name={item.name} />
            <span className="grow">{item.name}</span>
            <DaysBadge days={item.days} />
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