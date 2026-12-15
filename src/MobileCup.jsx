import React, {useLayoutEffect, useRef, useState} from 'react';
import {egp} from './cart-store';
import CoffeeGlass, {Sparks} from './CoffeeGlass';
import FoamArt from './FoamArt';
import Marker from './Marker';
import './mobile-cup.css';

const steps = [
  ['Pick your coffee', 'Tap a coffee. I’ll pour.'],
  ['Make it yours', 'Big day? Go large.'],
  ['Add some chaos', 'Tap to add. Tap again to undo.'],
  ['Sign your cup', 'I’ll try to spell it right.'],
];

const icons = {
  grind: 'M4 16h19l-2 12H7ZM23 17q10 -1 4 6h-5M4 31h23M10 12c4 -4 -4 -4 0 -8M17 12c4 -4 -4 -4 0 -8',
  house: 'M6 11h24l-4 20H10ZM8 16h20M14 7c3 -2 -3 -3 0 -5M21 7c3 -2 -3 -3 0 -5M18 26c-11 -8 -2 -9 0 -6c2 -3 11 -2 0 6Z',
  flat: 'M3 15h23q0 14 -11 14T3 15ZM25 17q11 -2 6 5l-7 1M4 31h24M11 11q-3 -3 1 -6M18 11q-3 -3 1 -6',
  cold: 'M7 11h22l-3 21H10ZM5 11V8h26v3ZM19 8l3 -6h7M12 18l5 -2l2 5l-5 2ZM20 22l5 2l-2 5l-5 -2Z',
  mocha: 'M5 17h21q0 13 -10 13T5 17ZM26 19q10 -1 4 6h-5M7 16Q3 11 12 10Q9 7 15 6L15 2Q22 4 21 9Q29 10 24 16M12 10h5M14 13h6',
  surprise: 'M17 3Q18 16 30 17Q18 18 17 31Q16 18 4 17Q16 16 17 3ZM27 4v6M24 7h6M7 25v6M4 28h6',
  shot: 'M4 13h21l-3 16H7ZM24 16q11 -1 6 6h-6M8 20h12M16 2v8M12 6h8',
  caramel: 'M10 12h16l3 6v13H7V18ZM13 12V7h10v5M18 7V3h11v3M8 20q5 -5 10 0t10 0M8 25q5 -5 10 0t10 0',
  vanilla: 'M18 13c-10 -16 -16 0 -6 3c-17 6 -4 15 3 7c-2 16 12 11 7 -1c15 10 14 -7 2 -6c13 -10 -2 -17 -6 -3ZM21 18a3 3 0 1 1 -6 0a3 3 0 1 1 6 0',
  hazelnut: 'M6 16Q2 25 17 32Q34 25 29 16Q18 8 6 16ZM5 16Q14 15 17 20Q25 15 30 16M17 12Q15 3 5 3Q5 12 17 12Q20 3 30 4Q27 12 17 12M12 20l3 5',
  cream: 'M6 30Q-1 25 8 20Q5 14 14 12Q22 10 16 3Q26 5 24 13Q30 16 27 20Q36 25 29 30ZM8 20Q15 22 21 18M27 20Q25 25 15 25M24 13L18 15',
  cinnamon: 'M4 22L23 4Q30 1 29 9L10 28Q4 31 4 22ZM5 22Q11 20 10 28M30 14L16 28Q16 34 22 32L33 20ZM19 26L23 30',
  ice: 'M3 7L16 3L20 15L7 20ZM8 10l5 -2M14 22L27 15L33 27L19 33ZM20 24l5 -3',
  chaos: 'M17 3l4 9l10 1l-7 7l2 10l-9 -5l-9 5l2 -10l-7 -7l10 -1ZM29 3v6M26 6h6',
};

function Icon({id}) {
  return <svg viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d={icons[id]}/></svg>;
}

export default function MobileCup({step, setStep, ticket, submit, nameEl, mobileCup, active, size, style, cup, name, art,
  setDrink, setSize, setMilk, setExtras, setStyle, writeName, setArt, orderUp, surprise, free, total, summary,
  drinks, sizes, milks, toppings, busy, welcome, repeat, fresh, src}) {
  const {drink, milk, extras} = active;
  const [pour, setPour] = useState(0);
  const title = useRef(null);
  const lastStep = useRef(step);
  const final = step === 3;
  const recipe = drinks[drink].name + ' · ' + summary;
  useLayoutEffect(() => {
    if (step !== lastStep.current && !ticket) {
      title.current.focus({preventScroll:true});
      title.current.closest('#build').scrollIntoView({behavior:'instant'});
    }
    lastStep.current = step;
  }, [step, ticket]);

  const option = (label, pressed, pick, price, icon) => (
    <button key={label} type="button" disabled={busy} aria-pressed={pressed} onClick={pick}>
      {icon && <Icon id={icon}/>}<span>{label}</span>
      {price != null && <small>{price}</small>}
    </button>
  );
  const choices = (list, current, pick) => list.map(([label,price],i) =>
    option(label, i === current, () => pick(i), price ? '+' + price : null));
  return <div className="mc-panel">
    <div className="mc-head">
      <h2 id="bc-title">Build your <Marker>cup.</Marker></h2>
      {!ticket && <div className="mc-progress" aria-hidden="true">
        {steps.map(([label], i) => <i key={label} className={i===step?'current':i<step?'past':''}/>)}
      </div>}
    </div>
    {ticket ? <div className="mc-ticket">{ticket}</div> : <>
      <div className="mc-preview">
        {final ? <>
          <svg className="mc-glass" viewBox="0 0 320 260" aria-hidden="true" strokeLinecap="round"><Sparks/></svg>
          <div className="mc-brand" style={{'--size':sizes[size][2]}}>
            <img ref={mobileCup} src={src} alt={recipe}/>
            {name && <span dir="auto" ref={nameEl} key={name} className={'bc-name bc-name-'+cup} aria-hidden="true">{name}</span>}
          </div>
          {art && <img className="bc-lid" src={art} alt="Your foam drawing"/>}
        </> : <CoffeeGlass key={pour} drink={drink} milk={milk} extras={extras} scale={[.91,1,1.08][size]} label={recipe} pouring={step===0}/>}
      </div>
      <p className="mc-brew" key={step}><img src="/brand/sipchaos-brandmark.svg" alt="Brew"/> {steps[step][1]}</p>
      <div className="mc-controls">
        <div className="mc-content">
          <h3 tabIndex={-1} ref={title}><span className="sr-only">Step {step+1} of 4. </span>{steps[step][0]}</h3>
          {step===0 && <>
            {welcome && <div className="mc-repeat">
              <span>Repeat your {welcome.drink}?</span>
              <button type="button" onClick={repeat}>Yes</button><button type="button" onClick={fresh}>No</button>
            </div>}
            <div className="mc-options mc-drinks">
              {drinks.map((d,i) => option(d.name, drink===i, () => {
                if (welcome) fresh();
                setDrink(i); setPour(n=>n+1);
              }, egp(d.price), d.id))}
              <button type="button" className="mc-surprise" disabled={busy} onClick={surprise}><Icon id="surprise"/>{busy?'Pouring…':'Surprise me'}</button>
            </div>
          </>}
          {step===1 && <>
            <h4>Size</h4>
            <div className="mc-options mc-thirds">{choices(sizes,size,setSize)}</div>
            <h4>Milk</h4>
            <div className="mc-options mc-thirds">{choices(milks,milk,setMilk)}</div>
          </>}
          {step===2 && <div className="mc-options mc-extras">
            {toppings.map(([id, label, price]) => option(label, !!extras[id], () => setExtras({...extras,[id]:!extras[id]}), price?'+'+price:'Free', id))}
          </div>}
          {final && <>
            <p className="mc-summary">{recipe}</p>
            <div className="mc-options mc-thirds">
              {['House pick','Cobalt','Cream'].map((label,i) => {
                const value = ['auto','A','S'][i];
                return option(label, style===value, () => setStyle(value));
              })}
            </div>
            <input dir="auto" className="bc-input" value={name} maxLength={18} placeholder="Your name (optional)" aria-label="Name on the cup" onChange={writeName}/>
            <FoamArt art={art} onSave={setArt}/>
          </>}
        </div>
        <div className="mc-bar">
          {step>0 && <button type="button" className="mc-back" onClick={()=>setStep(step-1)}>← Back</button>}
          <button type="button" className="mc-next" ref={submit} disabled={busy} onClick={final ? orderUp : ()=>setStep(step+1)}>
            <span aria-live="polite">{free?'FREE':egp(total)}</span> · {final?'Order up':'Next'} <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </>}
  </div>;
}
