import React, {useEffect, useLayoutEffect, useImperativeHandle, useMemo, useRef, useState} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import {stampOrder, useStamps} from './loyalty-store';
import FoamArt from './FoamArt';
import StampCard from './StampCard';
import Marker from './Marker';
import {cartAddCustom, egp} from './cart-store';
import {setLastOrder, savedOnArrival} from './order-store';
import {shareCup} from './story-card';
import './build-cup.css';
import MobileCup from './MobileCup';

const phone = matchMedia('(max-width: 700px)');
function watchPhone(change) {
  phone.addEventListener('change', change);
  return () => phone.removeEventListener('change', change);
}

gsap.registerPlugin(ScrollTrigger, useGSAP);

// The menu is a builder: every choice changes the cup in front of you, and Brew writes your name on it.
const DRINKS = [
  {id: 'grind', name: 'The Daily Grind', word: 'GRIND', note: 'Double shot, a little attitude.', price: 95, cup: 'A'},
  {id: 'house', name: 'House Latte', word: 'LATTE', note: 'Smooth, single origin, quiet.', price: 90, cup: 'S'},
  {id: 'flat', name: 'Flat White', word: 'FLAT', note: 'Less milk, more coffee.', price: 90, cup: 'S'},
  {id: 'cold', name: 'Cold Brew', word: 'COLD', note: 'Steeped 18 hours. Worth it.', price: 100, cup: 'A'},
  {id: 'mocha', name: 'Mocha', word: 'MOCHA', note: 'Chocolate, but make it coffee.', price: 100, cup: 'A'},
];
const SIZES = [['S', 0, .84], ['M', 15, 1], ['L', 25, 1.12]];
const MILKS = [['Whole', 0], ['Skim', 0], ['Oat', 15], ['Almond', 20], ['Coconut', 20], ['None', 0]];
const EXTRAS = [['shot', 'Extra shot', 20, '+1 SHOT'], ['caramel', 'Caramel', 15, 'CARAMEL'], ['vanilla', 'Vanilla', 15, 'VANILLA'], ['hazelnut', 'Hazelnut', 15, 'HAZELNUT'],
  ['cream', 'Whipped cream', 15, 'WHIP!'], ['cinnamon', 'Cinnamon', 5, 'CINNAMON'], ['ice', 'Extra ice', 0, 'ICE ICE'], ['chaos', 'Chaos dust', 10, 'CHAOS ✦']];
const PHONE_EXTRAS = {};
const DESKTOP_EXTRAS = {chaos: true};
const N = 24;
const saved = savedOnArrival?.config;
const canRepeat = saved && [saved.drink, saved.size, saved.milk].every(Number.isInteger)
  && DRINKS[saved.drink] && SIZES[saved.size] && MILKS[saved.milk]
  && ['auto', 'A', 'S'].includes(saved.style || 'auto')
  && typeof saved.name === 'string' && saved.name.length <= 18
  && (!saved.art || (typeof saved.art === 'string' && saved.art.startsWith('data:image/png;base64,')));
// Brew has an opinion about everything you pick
const SAY = {
  surprise: ["Trust me on this one.", "Chef's kiss. Barista's kiss?", "You'd never order this. That's the point.", "Chaos approved."],
  drink: {grind: 'Double shot. Bold start.', house: 'The quiet one. Respect.', flat: 'Less milk, more coffee. Classic.', cold: '18 hours of waiting. For you.', mocha: "Chocolate? I won't tell."},
  size: ['Just a taste, huh?', 'Middle. Smart.', 'Big day ahead?'],
  milk: ['Whole milk. Classic.', 'Skim it is.', 'Oat. Of course.', 'Almond. Fancy.', 'Coconut? Bold.', 'Black. Respect.'],
  extra: {shot: 'Another shot? You okay?', caramel: 'Sweet tooth.', vanilla: 'Vanilla. Smooth.', hazelnut: 'Hazelnut. Cozy.', cream: 'Whip! Say less.', cinnamon: 'A little spice. Nice.', ice: 'Ice ice, baby.', chaos: 'Chaos dust. My favourite.'},
  style: {auto: 'My pick, then.', A: 'Cobalt. Good taste.', S: 'Cream. Clean.'},
};
const cap = s => s.replace(/\S+/g, w => w[0].toUpperCase() + w.slice(1).toLowerCase());
const frame = (cup, f, w) => `/assets/cups/${cup}-${String(f).padStart(2, '0')}-${w}.webp`;

function Choice({label, step, children}) {
  return <fieldset className="bc-step"><legend><span>{step}</span>{label}</legend><div className="bc-opts">{children}</div></fieldset>;
}

export default function BuildCup({pendingFlight, ref}) {
  const mobile = React.useSyncExternalStore(watchPhone, () => phone.matches);
  const [step, setStep] = useState(0);
  const mobileCup = useRef(null);
  const root = useRef(null), canvas = useRef(null), imgs = useRef({}), st = useRef({cup: 'A', f: 0});
  const spin = useRef(null), drag = useRef(null);
  const stamps = useStamps();
  const free = stamps === 5;
  const receipt = useRef(null), submit = useRef(null), nameTimer = useRef(null);
  const [drink, setDrink] = useState(0);
  // Keep the original desktop defaults. A fresh phone order starts at the menu price.
  const [chosenSize, setSize] = useState(null);
  const [chosenMilk, setMilk] = useState(null);
  const [chosenExtras, setExtras] = useState(null);
  const size = chosenSize ?? (mobile ? 0 : 1);
  const black = ['grind', 'cold'].includes(DRINKS[drink].id);
  const milk = chosenMilk ?? (mobile ? (black ? 5 : 0) : 2);
  const extras = chosenExtras ?? (mobile ? PHONE_EXTRAS : DESKTOP_EXTRAS);
  const [style, setStyle] = useState('auto');
  const [name, setName] = useState('');
  const [art, setArt] = useState(null);
  const [returned, setReturned] = useState(false);
  const placed = useRef(false);
  const [order, setOrder] = useState(null);
  const [welcome, setWelcome] = useState(!!canRepeat);
  const [say, setSay] = useState({t: free ? "This one's on me." : savedOnArrival ? `Hey ${cap(savedOnArrival.who)}! Missed you.` : 'What are we drinking?', k: 0});
  const talk = t => { clearTimeout(nameTimer.current); setSay(x => ({t, k: x.k + 1})); };
  const [shareNote, setShareNote] = useState('');
  const d = DRINKS[drink];
  const cup = style === 'auto' ? d.cup : style;
  const total = d.price + SIZES[size][1] + MILKS[milk][1] + EXTRAS.reduce((s, [k, , p]) => s + (extras[k] ? p : 0), 0);
  const shown = useRef({v: total});
  const priceEl = useRef(null);

  // canvas turntable (same frames as before, now driven by every choice)
  const draw = () => {
    const c = canvas.current; if (!c) return;
    const {cup: cc, f} = st.current, list = imgs.current[cc];
    const k = ((Math.round(f) % N) + N) % N;
    if (nameEl.current) nameEl.current.style.visibility = k === 0 ? '' : 'hidden';
    const img = list?.[k]?.naturalWidth ? list[k] : list?.[0];
    if (!img?.naturalWidth) return;
    const ctx = c.getContext('2d'); ctx.clearRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
  };
  // Prioritize the two visible fronts. Load rotation frames only for the active cup.
  useEffect(() => {
    if (mobile) return;
    const w = 800;
    st.current = {cup, f: 0};
    canvas.current.width = w; canvas.current.height = w * 1.25;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); loadFrames(st.current.cup); } }, {rootMargin: '1200px 0px'});
    io.observe(root.current);
    return () => {
      io.disconnect();
      spin.current?.kill();
      spin.current = null;
      gsap.killTweensOf(st.current);
      for (const list of Object.values(imgs.current)) list.forEach(img => { img.onload = null; });
      imgs.current = {};
    };
  }, [mobile]);
  const loadFrames = (active, rotating = !reduce()) => {
    const width = canvas.current.width;
    const load = (cc, f) => {
      const list = imgs.current[cc] ??= [];
      if (list[f]) return;
      const im = list[f] = new Image();
      im.decoding = 'async';
      im.fetchPriority = f ? 'low' : 'high';
      im.onload = () => {
        const current = (Math.round(st.current.f) % N + N) % N;
        if (st.current.cup === cc && (!f || f === current)) draw();
      };
      im.src = frame(cc, f, width);
    };
    load(active, 0);
    load(active === 'A' ? 'S' : 'A', 0);
    if (rotating) for (let f = 1; f < N; f++) load(active, f);
  };

  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // half turn away, swap the cup out of sight, half turn back
  const turn = (nextCup, dir = 1) => {
    if (!canvas.current) return;
    loadFrames(nextCup);
    const s = st.current;
    spin.current?.kill(); gsap.killTweensOf(s);
    if (reduce()) { s.cup = nextCup; s.f = 0; draw(); return; }
    spin.current = gsap.timeline({onUpdate: draw})
      .to(s, {f: dir * N / 2, duration: .3, ease: 'power2.in'})
      .add(() => { s.cup = nextCup; })
      .to(s, {f: dir * N, duration: .38, ease: 'power2.out'})
      .add(() => { s.f = 0; draw(); });
  };
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } turn(cup, drink % 2 ? -1 : 1); }, [drink, cup]);

  useGSAP(() => {
    if (mobile) return;
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.bc-step', {y: 40, opacity: 0, stagger: .08, duration: .7, ease: 'power3.out', scrollTrigger: {trigger: '.bc-form', start: 'top 80%', once: true}});
      gsap.from('.bc-stage', {clipPath: 'inset(12% 12% 12% 12% round 40px)', duration: 1.1, ease: 'power3.out', scrollTrigger: {trigger: '.bc-stage', start: 'top 85%', once: true}});
    });
  }, {scope: root, dependencies: [mobile], revertOnUpdate: true});

  // size: the whole cup grows or shrinks
  useGSAP(() => {
    if (mobile) return;
    gsap.to('.bc-cupwrap', {scale: SIZES[size][2], duration: reduce() ? 0 : .6, ease: 'back.out(2)'});
  }, {scope: root, dependencies: [size, mobile]});

  // price counts up / down
  useEffect(() => {
    if (mobile) return;
    const tween = gsap.to(shown.current, {v: total, duration: reduce() ? 0 : .5, ease: 'power2.out', snap: {v: 1},
      onUpdate: () => { if (priceEl.current) priceEl.current.textContent = egp(shown.current.v); }});
    return () => tween.kill();
  }, [total, mobile]);

  // the name: shrink it until it fits across the front of the cup, never wrap
  const nameEl = useRef(null);
  useLayoutEffect(() => {
    const el = nameEl.current; if (!el) return;
    const fit = () => {
      if (!el.isConnected) return;
      el.style.visibility = mobile || Math.round(st.current.f) % N === 0 ? '' : 'hidden';
      el.style.fontSize = '';
      const box = el.parentElement.clientWidth * .4, w = el.scrollWidth;
      if (w > box) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * box / w) + 'px';
    };
    fit(); document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit); ro.observe(el.parentElement);
    return () => ro.disconnect();
  }, [name, mobile, step]);
  useEffect(() => {
    if (!nameEl.current || reduce()) return;
    const tween = gsap.fromTo(nameEl.current, {clipPath: 'inset(0 100% 0 0)'}, {clipPath: 'inset(0 0% 0 0)', duration: .5, ease: 'power1.out'});
    return () => tween.kill();
  }, [name]);

  const typed = useRef(false);
  useEffect(() => {
    const n = name.trim();
    if (!typed.current || n.length < 2) return;
    nameTimer.current = setTimeout(() => talk(`${cap(n)}. Got it. Probably.`), 900);
    return () => clearTimeout(nameTimer.current);
  }, [name]);

  // drag to turn by hand
  const down = e => { if (!e.isPrimary || e.button !== 0) return; spin.current?.progress(1); loadFrames(st.current.cup, true); drag.current = {x: e.clientX, f: st.current.f}; e.currentTarget.setPointerCapture(e.pointerId); gsap.killTweensOf(st.current); };
  const move = e => { if (!drag.current) return; st.current.f = drag.current.f - (e.clientX - drag.current.x) / 14; draw(); };
  const key = e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault(); spin.current?.progress(1); loadFrames(st.current.cup, true); const s = st.current; gsap.killTweensOf(s);
    gsap.to(s, {f: Math.round(s.f) + (e.key === 'ArrowRight' ? -3 : 3), duration: reduce() ? 0 : .3, ease: 'power2.out', onUpdate: draw});
  };
  const up = () => { if (!drag.current) return; drag.current = null; const s = st.current; gsap.to(s, {f: Math.round(s.f / N) * N, duration: reduce() ? 0 : .5, ease: 'power3.out', onUpdate: draw}); };

  const summary = useMemo(() => [SIZES[size][0], MILKS[milk][0] === 'None' ? 'no milk' : MILKS[milk][0] + ' milk',
    ...EXTRAS.filter(([k]) => extras[k]).map(([, l]) => l.toLowerCase())].join(' · '), [size, milk, extras]);

  const orderUp = () => {
    if (placed.current || preview || timer.current) return;
    placed.current = true;
    spin.current?.progress(1);
    gsap.killTweensOf(st.current);
    st.current.f = 0;
    draw();
    const paid = free ? 0 : total;
    const count = stampOrder();
    const who = name.trim() || 'you';
    const key = [free ? 'reward' : 'cup', d.id, size, milk, cup, ...EXTRAS.filter(([k]) => extras[k]).map(([k]) => k), who].join(':');
    if (!reduce()) {
      pendingFlight.current = {
        origin: (mobile ? mobileCup : canvas).current.getBoundingClientRect(),
        src: frame(cup, 0, 480), cup, name: name.trim(), art,
      };
    }
    cartAddCustom({key, name: `${d.name} for ${who}`, price: paid, detail: summary});
    const no = Math.floor(100 + Math.random() * 899);
    setLastOrder({who, drink: d.name, summary, total: paid, cup, config: {drink, size, milk, extras, style, name, art}});
    talk(count === 5 ? "Card's full. Next one's free!" : free ? "This one's on me." : 'Coming right up!'); setShareNote(''); setWelcome(false);
    const lines = [
      [d.name, d.price],
      ['Size ' + SIZES[size][0], SIZES[size][1]],
      [MILKS[milk][0] === 'None' ? 'No milk' : MILKS[milk][0] + ' milk', MILKS[milk][1]],
      ...EXTRAS.filter(([key]) => extras[key]).map(([, label, price]) => [label, price]),
    ];
    setOrder({no, who, art, cup, d: d.name, summary, total: paid, count, lines});
  };
  const revealStage = () => {
    if (mobile) {
      root.current.scrollIntoView({behavior: 'instant'});
      return;
    }
    const stage = root.current.querySelector('.bc-stage');
    const box = stage.getBoundingClientRect();
    const frame = stage.parentElement;
    const inset = parseFloat(getComputedStyle(frame).top) + box.top - frame.getBoundingClientRect().top;
    if (box.top < inset - 1 || box.bottom > innerHeight) {
      window.scrollBy({top: box.top - inset, behavior: 'instant'});
    }
  };
  useLayoutEffect(() => {
    if (!order) return;
    receipt.current.focus({preventScroll: true});
    revealStage();
  }, [order]);
  const again = (focus = true) => {
    placed.current = false;
    if (mobile) {
      setStep(0);
      setSize(null); setMilk(null); setExtras(null);
      setName(''); setStyle('auto'); setArt(null);
    }
    setReturned(true);
    setOrder(null);
    talk(free ? "This one's on me." : 'What are we drinking?');
    if (!focus) return;
    requestAnimationFrame(() => {
      submit.current?.focus({preventScroll: true});
      revealStage();
    });
  };

  useImperativeHandle(ref, () => ({
    another() { if (order) again(false); },
  }));
  const same = () => {
    const c = saved;
    typed.current = false;
    setDrink(c.drink); setSize(c.size); setMilk(c.milk); setExtras(c.extras || {}); setStyle(c.style || 'auto'); setName(c.name || ''); setArt(c.art || null);
    setWelcome(false); talk(`The usual for ${cap(savedOnArrival.who)}. On it.`);
  };
  const fresh = () => { setWelcome(false); talk('Something new? Love that.'); };
  const share = async () => {
    if (shareNote === 'Making your card…') return;
    setShareNote('Making your card…');
    try { const r = await shareCup({who: order.who, drink: order.d, summary: order.summary, total: order.total, cup: order.cup, art: order.art}); setShareNote(r === 'saved' ? 'Saved. Post it, tag us.' : r === 'shared' ? 'Shared. Brew is blushing.' : ''); }
    catch { setShareNote("Couldn't make the card. Try again?"); }
  };

  // Preview the reels without changing the actual recipe or spinning the cup on every tick.
  const [preview, setPreview] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const surprise = () => {
    if (timer.current || preview || placed.current) return;
    clearTimeout(nameTimer.current);
    const grid = root.current.querySelector('.bc-grid');
    if (grid && innerWidth > 860 && grid.getBoundingClientRect().top > 155) {
      grid.scrollIntoView({block:'start', behavior: reduce() ? 'instant' : 'smooth'});
    }
    setWelcome(false);
    const index = list => Math.floor(Math.random() * list.length);
    const pool = [...EXTRAS], selected = {};
    for (let n = Math.floor(Math.random() * 4); n > 0; n--) {
      const [[key]] = pool.splice(index(pool), 1);
      selected[key] = true;
    }
    const next = index(DRINKS);
    const finish = () => {
      timer.current = null;
      setPreview(null);
      setDrink(next); setSize(index(SIZES)); setMilk(index(MILKS)); setExtras(selected);
      if (next === drink) turn(cup);
      talk(SAY.surprise[index(SAY.surprise)]);
    };
    if (reduce()) return finish();
    const delays = [50, 55, 60, 70, 80, 90, 110, 130, 155, 210, 290];
    const tick = i => {
      if (i === delays.length || reduce()) return finish();
      setPreview({drink: (drink + i + 1) % DRINKS.length, milk: (milk + i + 1) % MILKS.length,
        extras: {[EXTRAS[i % EXTRAS.length][0]]: true}});
      timer.current = setTimeout(() => tick(i + 1), delays[i]);
    };
    tick(0);
  };
  const active = preview || {drink, milk, extras};
  const pill = (pressed, onClick, label, extra) => <button type="button" key={label} disabled={!!preview} className="bc-pill" aria-pressed={pressed} onClick={onClick}>{label}{extra != null && extra > 0 && <small>+{extra}</small>}</button>;

  const writeName = e => (typed.current = true) && setName(e.target.value.replace(/[\uFE00-\uFE0F]|[^\p{L}\p{M}\p{N} .'-]/gu, '').trimStart());
  const ticket = order && <div className="bc-receipt" ref={receipt} tabIndex={-1} role="region" aria-label="Order receipt">
    <p className="bc-r-head">{order.art && <img className="bc-r-art" src={order.art} alt="Your foam drawing" />}<b>SIP CHAOS</b><span>ORDER #{order.no} · BARISTA: BREW</span></p>
    <p className="bc-r-for"><span>for: <bdi>{order.who}</bdi></span><span className="bc-stamp">ORDER UP!</span></p>
    <ul>{order.lines.map(([l, p]) => <li key={l}><span>{l}</span><i /><span>{p ? p : '—'}</span></li>)}</ul>
    <p className="bc-r-total"><span>TOTAL</span><b>{order.total ? egp(order.total) : 'FREE'}</b></p>
    <p className="bc-r-note">added to your bag · pick up at the kiosk</p>
    <StampCard count={order.count} />
    <div className="bc-actions">
      <button type="button" className="bc-share" onClick={share}>Share your cup</button>
      <button type="button" className="bc-again" onClick={() => again()}>Another one?</button>
    </div>
    {shareNote && <p className="bc-share-note" role="status">{shareNote}</p>}
  </div>;

  if (mobile) return <section ref={root} id="build" className="bc mc" aria-labelledby="bc-title">
    <MobileCup {...{step, setStep, ticket, submit, nameEl, mobileCup, active, size, style, cup, name, art,
      setDrink, setSize, setMilk, setExtras, setStyle, writeName, setArt, orderUp, surprise, free, total, summary}}
      drinks={DRINKS} sizes={SIZES} milks={MILKS} toppings={EXTRAS} busy={!!preview}
      welcome={welcome && savedOnArrival} repeat={() => { same(); setStep(4); }} fresh={fresh}
      src={frame(cup, 0, 480)} frame={frame} say={SAY} />
  </section>;

  return <section ref={root} id="build" className="bc street-paper" aria-labelledby="bc-title">
    <div className="bc-head">
      <p className="eyebrow">02 · Order</p>
      <h2 id="bc-title">Build your <Marker>cup.</Marker></h2>
      <p className="bc-lede">Pick it. Name it. Brew pours it, prices in EGP.</p>
    </div>

    <div className="bc-grid">
      <div className="bc-stage-frame">
        <div className={order ? "bc-stage bc-printed" : returned ? "bc-stage bc-return" : "bc-stage"} data-cup={cup}>
          <p className="bc-word" aria-hidden="true">{d.word}</p>
          <div className="bc-cupwrap">
            <canvas ref={canvas} className="bc-cup" role="img" aria-label={`${d.name}, size ${SIZES[size][0]}${name ? `, with ${name} written on it` : ''}. Drag or use the arrow keys to turn it.`}
              onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} tabIndex={order ? -1 : 0} onKeyDown={key} />
            {name && <span dir="auto" ref={nameEl} key={name} className={'bc-name bc-name-' + cup} aria-hidden="true">{name}</span>}
          </div>
          {art && <img className="bc-lid" src={art} alt="Your foam drawing" />}
          <div className="bc-badges" aria-hidden="true">
            {EXTRAS.map(([k, , , tag], i) => extras[k] && <span key={k} className={'bc-badge bc-badge-' + i}>{tag}</span>)}
          </div>
          <span className="bc-hint" aria-hidden="true">drag to turn ↔</span>
          <div className="bc-brew" aria-hidden="true">
            <p key={say.k} className="bc-say">{say.t}</p>
            <img src="/assets/v2/brew-wave-480.webp" width="465" height="700" alt="" loading="lazy" decoding="async" />
          </div>
          <div className="bc-total"><small>Your cup</small><b><span className={free ? 'bc-was' : ''} ref={priceEl}>{egp(total)}</span>{free && ' FREE'}</b><span>{summary}</span></div>

          {ticket}
        </div>

      </div>
      <span className="sr-only" role="status">{say.t} {order && `Order for ${order.who}, ${egp(order.total)}. ${order.count} of 5 stamps.`}</span>
      <form inert={!!order} className="bc-form" onSubmit={e => { e.preventDefault(); orderUp(); }}>
        {welcome && <div className="bc-welcome" role="status">
          <p><b>Welcome back, {cap(savedOnArrival.who)}.</b> Same as last time?<span>{savedOnArrival.drink}, {savedOnArrival.summary.replaceAll(' · ', ', ')}</span></p>
          <div><button type="button" className="bc-w-same" onClick={same}>Same again</button><button type="button" className="bc-w-new" onClick={fresh}>Something new</button></div>
        </div>}
        <button type="button" className="bc-outline bc-surprise" aria-disabled={!!preview} onClick={surprise}><span aria-hidden="true">✦</span> Surprise me</button>
        <span className="sr-only" role="status">{preview ? 'Choosing your cup…' : d.name + ', ' + summary}</span>
        <Choice step="1" label="Pick a drink">
          {DRINKS.map((x, i) => <button type="button" key={x.id} disabled={!!preview} className="bc-drink" aria-pressed={active.drink === i} onClick={() => { setDrink(i); talk(SAY.drink[x.id]); }}>
            <b>{x.name}</b><span>{x.note}</span><em>{egp(x.price)}</em>
          </button>)}
        </Choice>
        <Choice step="2" label="Size">{SIZES.map(([l, p], i) => pill(size === i, () => { setSize(i); talk(SAY.size[i]); }, l, p))}</Choice>
        <Choice step="3" label="Milk">{MILKS.map(([l, p], i) => pill(active.milk === i, () => { setMilk(i); talk(SAY.milk[i]); }, l, p))}</Choice>
        <Choice step="4" label="Extras">{EXTRAS.map(([k, l, p]) => pill(!!active.extras[k], () => { const on = !extras[k]; setExtras({...extras, [k]: on}); talk(on ? (k === 'shot' && d.id === 'grind' ? 'Triple shot? You okay?' : SAY.extra[k]) : `Fine, no ${l.toLowerCase()}.`); }, l, p))}</Choice>
        <Choice step="5" label="Cup">
          {[['auto', 'House pick'], ['A', 'Cobalt'], ['S', 'Cream']].map(([v, l]) => pill(style === v, () => { setStyle(v); talk(SAY.style[v]); }, l))}
        </Choice>
        <fieldset className="bc-step"><legend><span>6</span>Name on the cup</legend>
          <input dir="auto" readOnly={!!preview} className="bc-input" value={name} maxLength={18} placeholder="Brew will spell it wrong" aria-label="Name to write on the cup"
            onChange={writeName} />
        </fieldset>
        <FoamArt art={art} disabled={!!preview} onSave={value => {
          setArt(value);
          revealStage();
          talk(value ? 'Picasso. In foam.' : 'A clean slate.');
        }} />
        <button ref={submit} disabled={!!preview} type="submit" className="bc-order">Order up <span>{free ? <><s>{egp(total)}</s> FREE</> : egp(total)}</span></button>
      </form>
    </div>
  </section>;
}
