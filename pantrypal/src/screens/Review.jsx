import { useState } from 'react'; 
import { Sparkles } from 'lucide-react'; 
import { Header, FoodIcon, daysLabel } from '../components.jsx';


export default function Review({ params, back, addItems, switchTab }) { 
  const found = (params.items || []).filter((item) => item.name); 
  const [checked, setChecked] = useState(found.map(() => true)); 

  const toggle = (i) => setChecked(checked.map((c, j) => (j === i ? !c : c))); 

  const addToPantry = () => { 
    addItems(found.filter((_, i) => checked[i])); 
    switchTab('home'); 
  }; 

  const count = checked.filter(Boolean).length; 

  return (
    <> 
      <Header title="Review items" subtitle={`${found.length} items found`} onBack={back} /> 
      <div className="note small"> 
        <Sparkles size={16} /> AI read your receipt. Check the items before adding them. 
      </div> 
      {found.map((item, i) => ( 
        <label key={i} className="row list-row"> 
          <input type="checkbox" checked={checked[i]} onChange={() => toggle(i)} /> 
          <FoodIcon name={item.name} /> 
          <span className="grow"> 
            <span className="bold block">{item.name}</span> 
            <span className="muted small block">{item.place} · lasts {daysLabel(item.days)}</span> 
          </span> 
        </label> 
      ))} 
      <button className="btn dark" onClick={addToPantry} disabled={count === 0}> 
        Add {count} to pantry 
      </button> 
    </> 
  ); 
}