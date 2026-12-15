import React, {useEffect, useRef, useState} from 'react';
import {egp} from './cart-store';
import {milkFill} from './CoffeeGlass';
import FoamArt from './FoamArt';
import Marker from './Marker';
import './mobile-cup.css';

// One screen: the cup is the hero, a barista counter below it. Every tap throws the ingredient into the cup.
const TABS = ['Coffee', 'Size', 'Milk', 'Extras', 'Name'];
const LINES = {
  Coffee: 'Pick one. I’ll pour.',
  Size: 'Big day? Go large.',
  Milk: 'Milk decides the mood.',
  Extras: 'Throw it in. Tap again to take it out.',
  Name: 'Your name. I’ll spell it wrong.',
};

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
  cup: 'M8 8h20l-3 24H11ZM6 8h24',
};
const Icon = ({id, style}) => <svg viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" style={style}><path d={icons[id]}/></svg>;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// The number on the stage rolls to the new price instead of jumping.
function Price({value}) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (reduced()) { setShown(value); from.current = value; return; }
    const a = from.current, t0 = performance.now(); let raf;
    const tick = t => { const k = Math.min(1, (t - t0) / 420); const v = Math.round(a + (value - a) * (1 - (1 - k) ** 3)); setShown(v); if (k < 1) raf = requestAnimationFrame(tick); else from.current = value; };
    raf = requestAnimationFrame(tick); return () => { cancelAnimationFrame(raf); from.current = value; };
  }, [value]);
  return <>{egp(shown)}</>;
}

export default function MobileCup({step, setStep, ticket, submit, nameEl, mobileCup, active, size, style, cup, name, art,
  setDrink, setSize, setMilk, setExtras, setStyle, writeName, setArt, orderUp, surprise, free, total, summary,
  drinks, sizes, milks, toppings, busy, welcome, repeat, fresh, src, frame, say: SAY}) {
  const {drink, milk, extras} = active;
  const tab = Math.min(step, 4), label = TABS[tab];
  const target = mobileCup, rail = useRef(null);
  const recipe = drinks[drink].name + ' · ' + summary;
  const [line, setLine] = useState(null);
  const talk = t => setLine({t, k: Math.random()});
  const said = line ? line.t : LINES[label];

  // The same turning 3D cup as desktop: a quick spin when the drink or cup changes, drag to turn.
  const [f, setF] = useState(0);
  const anim = useRef(0), drag = useRef(null), first = useRef(true);
  useEffect(() => { for (let i = 0; i < 24; i++) new Image().src = frame(cup, i, 480); }, [cup]);
  const turnTo = (from, to, ms) => {
    cancelAnimationFrame(anim.current);
    if (reduced()) { setF(((to % 24) + 24) % 24); return; }
    const t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 3;
      setF((((Math.round(from + (to - from) * e)) % 24) + 24) % 24); if (k < 1) anim.current = requestAnimationFrame(step); };
    anim.current = requestAnimationFrame(step);
  };
  useEffect(() => { if (first.current) { first.current = false; return; } turnTo(0, 24, 800); }, [drink, cup]);
  useEffect(() => () => cancelAnimationFrame(anim.current), []);
  const down = e => { cancelAnimationFrame(anim.current); drag.current = {x: e.clientX, f}; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = e => { if (!drag.current) return; setF(((Math.round(drag.current.f - (e.clientX - drag.current.x) / 12) % 24) + 24) % 24); };
  const up = () => { if (!drag.current) return; drag.current = null; turnTo(f, f > 12 ? 24 : 0, 400); };

  useEffect(() => { rail.current?.scrollTo({left: 0}); }, [tab]);

  // Throw the tapped ingredient into the cup: an arc, a splash, a little wobble.
  const toss = (e, adding = true) => {
    const cupBox = target.current?.getBoundingClientRect();
    if (reduced() || !cupBox) return;
    const land = () => target.current?.animate(
      [{transform: 'rotate(0)'}, {transform: 'rotate(-4deg) translateY(4px)'}, {transform: 'rotate(3deg)'}, {transform: 'rotate(0)'}],
      {duration: 420, easing: 'ease-out'});
    const icon = e.currentTarget.querySelector('svg,.mc-swatch');
    if (!icon || !adding) { land(); return; }
    const a = icon.getBoundingClientRect();
    const fly = document.createElement('span');
    fly.className = 'mc-fly';
    fly.append(icon.cloneNode(true));
    const r = 26;
    Object.assign(fly.style, {left: a.left + a.width / 2 - r + 'px', top: a.top + a.height / 2 - r + 'px'});
    document.body.append(fly);
    const dx = cupBox.left + cupBox.width / 2 - (a.left + a.width / 2), dy = cupBox.top + cupBox.height * .3 - (a.top + a.height / 2);
    fly.animate([
      {transform: 'translate(0,0) scale(1) rotate(0)'},
      {transform: `translate(${dx * .5}px,${dy - 90}px) scale(1.6) rotate(-160deg)`, offset: .5},
      {transform: `translate(${dx}px,${dy}px) scale(.5) rotate(-320deg)`, opacity: .9},
    ], {duration: 560, easing: 'cubic-bezier(.3,.1,.4,1)'}).onfinish = () => {
      fly.remove();
      land();
      const ring = document.createElement('i'); ring.className = 'mc-splash'; target.current?.append(ring);
      setTimeout(() => ring.remove(), 600);
    };
  };

  const card = (key, title, sub, pressed, pick, icon, swatch) =>
    <button key={key} type="button" className="mc-card" disabled={busy} aria-pressed={pressed}
      onClick={e => { const was = pressed; pick(); toss(e, !was); }} data-say={key}>
      {swatch !== undefined ? <span className="mc-swatch" style={{background: swatch || 'none'}}/> : <Icon id={icon}/>}
      <b>{title}</b>{sub && <small>{sub}</small>}
    </button>;

  if (ticket) return <div className="mc-panel"><div className="mc-head"><h2 id="bc-title">Build your <Marker>cup.</Marker></h2></div><div className="mc-ticket">{ticket}</div></div>;

  return <div className="mc-panel">
    <div className="mc-head"><h2 id="bc-title">Build your <Marker>cup.</Marker></h2></div>

    <div className="mc-stage" data-cup={cup}>
      <p className="bc-word" aria-hidden="true">{drinks[drink].word}</p>
      <div className="mc-cupwrap" ref={target} style={{'--size': sizes[size][2]}}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <img className="mc-cup" src={frame(cup, f, 480)} alt={recipe} draggable="false"/>
        {name && <span dir="auto" ref={nameEl} key={name} className={'bc-name bc-name-' + cup} style={{opacity: f === 0 ? 1 : 0}} aria-hidden="true">{name}</span>}
      </div>
      {art && <img className="bc-lid" src={art} alt="Your foam drawing"/>}
      <div className="bc-badges" aria-hidden="true">
        {toppings.map(([k, , , tag], i) => extras[k] && <span key={k} className={'bc-badge bc-badge-' + i}>{tag}</span>)}
      </div>
      <div className="mc-total"><small>Your cup</small><b aria-live="polite">{free ? 'FREE' : <Price value={total}/>}</b></div>
      <div className="mc-brewguy" aria-hidden="true">
        <p key={line ? line.k : label} className="mc-say">{said}</p>
        <img src="/assets/v2/brew-wave-480.webp" width="465" height="700" alt=""/>
      </div>
    </div>

    <div className="mc-tabs" role="tablist" aria-label="Build steps">
      {TABS.map((t, i) => <button key={t} role="tab" type="button" aria-selected={i === tab} onClick={() => { setStep(i); setLine(null); }}>{t}</button>)}
    </div>

    <div className="mc-counter" role="tabpanel" aria-label={label}>
      {tab === 0 && welcome && <div className="mc-repeat"><span>Same as last time? {welcome.drink}</span>
        <button type="button" onClick={repeat}>Yes</button><button type="button" onClick={fresh}>New</button></div>}
      {tab < 4 ? <div className="mc-rail" ref={rail}>
        {tab === 0 && <>
          {drinks.map((d, i) => card(d.id, d.name, egp(d.price), drink === i, () => { if (welcome) fresh(); setDrink(i); talk(SAY.drink[d.id]); }, d.id))}
          <button type="button" className="mc-card mc-surprise" disabled={busy} onClick={() => { surprise(); talk(SAY.surprise[Math.floor(Math.random() * SAY.surprise.length)]); }}><Icon id="surprise"/><b>{busy ? 'Pouring…' : 'Surprise me'}</b><small>Brew picks</small></button>
        </>}
        {tab === 1 && sizes.map(([l, p], i) => card(l, ['Small', 'Medium', 'Large'][i] || l, p ? '+' + p : 'Base', size === i, () => { setSize(i); talk(SAY.size[i]); }, 'cup'))
          .map((el, i) => React.cloneElement(el, {style: {'--cup': .62 + i * .19}}))}
        {tab === 2 && milks.map(([l, p], i) => card(l, l, p ? '+' + p : 'Free', milk === i, () => { setMilk(i); talk(SAY.milk[i]); }, null, milkFill[i] ?? ''))}
        {tab === 3 && toppings.map(([id, l, p]) => card(id, l, p ? '+' + p : 'Free', !!extras[id], () => { const on = !extras[id]; setExtras({...extras, [id]: on}); talk(on ? SAY.extra[id] : `Fine, no ${l.toLowerCase()}.`); }, id))}
      </div> : <div className="mc-sign">
        <input dir="auto" className="bc-input" value={name} maxLength={18} placeholder="Name on the cup" aria-label="Name on the cup" onChange={writeName}/>
        <div className="mc-styles">{['House pick', 'Cobalt', 'Cream'].map((l, i) => {
          const v = ['auto', 'A', 'S'][i];
          return <button key={l} type="button" aria-pressed={style === v} onClick={() => { setStyle(v); talk(SAY.style[v]); }}>{l}</button>;
        })}</div>
        <FoamArt art={art} onSave={setArt}/>
      </div>}
    </div>

    <div className="mc-bar">
      {tab < 4 && <button type="button" className="mc-skip" onClick={() => { setStep(tab + 1); setLine(null); }}>{TABS[tab + 1]} →</button>}
      <button type="button" className="mc-next" ref={submit} disabled={busy} onClick={orderUp}>
        Order up · <span>{free ? 'FREE' : egp(total)}</span>
      </button>
    </div>
  </div>;
}
