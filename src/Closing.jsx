import React, {useEffect, useRef, useState} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import {useLastOrder} from './order-store';
import './closing.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Last sip. The cup you built, held up while you drink it down; then the camera pulls back
// and it takes its place on the wall with everyone else who stopped by today.
const NAMES = ['Omar', 'Salma', 'Youssef', 'Nour', 'Karim', 'Mariam', 'Ziad', 'Laila', 'Adam', 'Farida', 'Mostafa', 'Jana',
  'Ali', 'Malak', 'Tamer', 'Rana', 'Seif', 'Habiba', 'Khaled', 'Dina', 'Hassan', 'Yara', 'Amr', 'Sara', 'Mona', 'Ahmed',
  'Reem', 'Hamza', 'Lina', 'Marwan', 'Nada', 'Yassin', 'Hoda', 'Sherif', 'Aya', 'Tarek', 'Mai', 'Ramy', 'Shahd', 'Fady',
  'Rokaya', 'Basel', 'Alia', 'Ismail', 'Noha', 'Moaz', 'Judy', 'Eslam', 'Logy', 'Hazem', 'Nardine', 'Abdo', 'Menna',
  'Sam', 'Leo', 'Mia', 'Noah', 'Zeina', 'Bebo', 'Sherry'];
const DRINKS = ['Daily Grind', 'House Latte', 'Flat White', 'Cold Brew', 'Mocha'];
const MILKS = ['Oat milk', 'Whole milk', 'Almond milk', 'Coconut milk', 'Skim milk', 'No milk'];
const EXTRAS = ['extra shot', 'caramel', 'vanilla', 'hazelnut', 'whipped cream', 'cinnamon', 'extra ice', 'chaos dust'];
const QUOTES = ["Same order every day. Legend.", "Runs late. Always. Cup's ready anyway.", "Asked for 'surprise me'. Got chaos.",
  "Drew a cat on the foam. It's a potato.", "Tips in compliments. Fine by me.", "Third one today. I'm not judging. Okay, a little.",
  "Says it's for a friend. It's not.", "Ordered in 4 seconds. Respect.", "Took 10 minutes to pick. Worth it.",
  "Comes in with headphones, leaves with a smile.", "First cup ever here. Welcome to the chaos."];
// latte art seen from above, drawn in the same brown as the foam tool
const ART = [
  'M50 70C36 60 28 52 28 42 28 35 33 30 39.5 30 44 30 47.5 32.5 50 36.5 52.5 32.5 56 30 60.5 30 67 30 72 35 72 42 72 52 64 60 50 70Z',
  'M50 24V76M50 32C42 34 38 38 36 42M50 32C58 34 62 38 64 42M50 44C41 46 35 50 33 55M50 44C59 46 65 50 67 55M50 56C43 58 39 62 38 66M50 56C57 58 61 62 62 66',
  'M36 40H37M63 40H64M34 56C40 66 60 66 66 56',
  'M50 26L56 43H74L59.5 53.5 65 71 50 60.5 35 71 40.5 53.5 26 43H44Z',
  'M28 62L32 36 42 50 50 32 58 50 68 36 72 62Z',
];
function Foam({art, src}) {
  return <svg className="cl-foam" viewBox="0 0 100 100" aria-hidden="true">
    <defs><radialGradient id="clf" cx="50%" cy="45%" r="55%"><stop offset="0" stopColor="#f3e2c6" /><stop offset=".62" stopColor="#e3c296" /><stop offset=".86" stopColor="#a8703f" /><stop offset="1" stopColor="#5a321b" /></radialGradient><clipPath id="clfc"><circle cx="50" cy="50" r="41" /></clipPath></defs>
    <circle cx="50" cy="50" r="47" fill="var(--blue)" /><circle cx="50" cy="50" r="41" fill="url(#clf)" />
    {src ? <image href={src} x="9" y="9" width="82" height="82" clipPath="url(#clfc)" />
      : <path d={ART[art]} fill={art === 2 ? 'none' : 'rgba(110,64,36,.55)'} stroke="#6e4024" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />}
  </svg>;
}
const WALL = NAMES.map((n, i) => {
  const h = (i * 2654435761) >>> 0;
  const extras = EXTRAS.filter((_, k) => (h >>> (k + 3)) % 4 === 0).slice(0, 3);
  return {name: n, cup: h % 3 === 0 ? 'S' : (h % 5 === 1 ? 'S' : 'A'), drink: DRINKS[(h >>> 7) % 5], tilt: ((h >>> 11) % 9) - 4,
    milk: MILKS[(h >>> 13) % MILKS.length], extras, art: (h >>> 17) % ART.length, quote: QUOTES[(h >>> 5) % QUOTES.length],
    time: `${7 + ((h >>> 9) % 12)}:${String((h >>> 15) % 60).padStart(2, '0')}`};
});
const TITLE = 'SEE YOU AGAIN.';
// the O from the logo: a cup seen from above with a heart in the foam
const HeartO = () => <svg className="cl-o" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="11" />
  <g className="cl-beat"><path className="cl-heart" fill="currentColor" d="M50 71C38 62 29.5 55 29.5 45.5 29.5 39 34.5 34 40.6 34 45 34 48.2 36.5 50 40 51.8 36.5 55 34 59.4 34 65.5 34 70.5 39 70.5 45.5 70.5 55 62 62 50 71Z" /></g>
</svg>;
const fit = s => `${Math.min(11, 64 / Math.max(3, s.length))}cqw`;

function Cup({cup, name, className = '', children}) {
  return <div className={'cl-cup ' + className}>
    <img src={`/assets/cups/${cup}-00-480.webp`} width="480" height="600" loading="lazy" decoding="async" alt="" />
    {children}
    <span dir="auto" className={'cl-name cl-name-' + cup} style={{fontSize: fit(name)}}>{name}</span>
  </div>;
}

export default function Closing({onAnother}) {
  const root = useRef(null);
  const order = useLastOrder();
  const who = order?.who || 'You';
  const cup = order?.cup || 'A';
  const drink = order?.drink?.replace(/^The /, '') || 'House Latte';
  const [live, setLive] = useState(false);
  // a new order makes the footer receipt taller: re-measure the scroll scenes below so nothing jumps
  useEffect(() => { const id = requestAnimationFrame(() => ScrollTrigger.refresh()); return () => cancelAnimationFrame(id); }, [order?.who, order?.total, order?.summary]);
  const [pick, setPick] = useState(null); // {i, x, y, side} — i = -1 is your own cup
  const card = useRef(null), opener = useRef(null);
  const close = () => { setPick(null); opener.current?.focus({preventScroll: true}); };
  useEffect(() => { if (!live) setPick(null); }, [live]);
  useEffect(() => {
    if (!pick) return;
    card.current?.focus({preventScroll: true});
    const key = e => e.key === 'Escape' && close();
    const out = e => { if (!card.current?.contains(e.target) && !e.target.closest?.('.cl-pick')) close(); };
    addEventListener('keydown', key); addEventListener('pointerdown', out);
    return () => { removeEventListener('keydown', key); removeEventListener('pointerdown', out); };
  }, [pick]);
  const open = (i, e) => {
    const btn = e.currentTarget; opener.current = btn;
    const pin = root.current.querySelector('.cl-pin').getBoundingClientRect(), b = btn.getBoundingClientRect();
    const mobile = pin.width < 700;
    setPick(p => p && p.i === i ? null : {i, mobile, side: b.left + b.width / 2 > pin.left + pin.width / 2 ? 'left' : 'right',
      x: b.left - pin.left + (b.left + b.width / 2 > pin.left + pin.width / 2 ? -12 : b.width + 12), y: Math.min(Math.max(b.top - pin.top - 20, 12), pin.height - 330)});
  };

  useGSAP(() => {
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const headerH = () => document.querySelector('.site-header')?.offsetHeight || 0;
      const hero = q('.cl-hero')[0], slot = q('.cl-slot-cup')[0], pct = q('.cl-pct b')[0];
      // where the big cup has to land: the empty slot on the wall, measured from layout (transforms ignored)
      const land = () => {
        const wall = slot.offsetParent; const sx = wall.offsetLeft + slot.offsetLeft + slot.offsetWidth / 2, sy = wall.offsetTop + slot.offsetTop + slot.offsetHeight / 2;
        const hx = hero.offsetLeft + hero.offsetWidth / 2, hy = hero.offsetTop + hero.offsetHeight / 2;
        return {x: sx - hx, y: sy - hy, s: slot.offsetHeight / hero.offsetHeight};
      };
      const tl = gsap.timeline({
        defaults: {ease: 'none'},
        scrollTrigger: {trigger: root.current, start: () => `top ${headerH()}px`, end: '+=300%', pin: '.cl-pin', scrub: .8, invalidateOnRefresh: true,
          onUpdate: self => { const l = self.progress > .8; setLive(v => v === l ? v : l); const v = Math.round(100 * gsap.utils.clamp(0, 1, 1 - (self.progress - .06) / .38)); if (pct.textContent !== v + '%') pct.textContent = v + '%'; }},
      });
      // Introduce the last sip directly below the tape, before the wall pins.
      gsap.timeline({scrollTrigger: {trigger: root.current, start: 'top 96%', end: 'top 58%', scrub: .2}})
        .fromTo(hero, {yPercent: 12, opacity: 0}, {yPercent: 0, opacity: 1, ease: 'power2.out'}, 0)
        .fromTo(q('.cl-lede > *'), {y: 24, opacity: 0}, {y: 0, opacity: 1, stagger: .06, ease: 'power2.out'}, 0);
      tl.set(hero, {rotation: -3}, 0)
        .fromTo(q('.cl-level'), {scaleY: 1}, {scaleY: 0, duration: .38}, .06)
        .to(q('.cl-hero'), {rotation: 9, duration: .38, ease: 'sine.inOut'}, .06)
        .fromTo(q('.cl-slurp'), {scale: 0, opacity: 0, rotation: -18}, {scale: 1, opacity: 1, rotation: 0, stagger: .1, duration: .04, ease: 'back.out(3)'}, .1)
        .to(q('.cl-slurp'), {opacity: 0, scale: .6, stagger: .1, duration: .04}, .17)
        .to(q('.cl-lede'), {opacity: 0, y: -40, duration: .06}, .46)
        // pull back: the wall comes in from behind, the cup flies to its slot
        .fromTo(q('.cl-wall'), {scale: 1.9, opacity: 0}, {scale: 1, opacity: 1, duration: .26, ease: 'power2.inOut'}, .48)
        .to(q('.cl-hero'), {x: () => land().x, y: () => land().y, scale: () => land().s, rotation: 0, duration: .26, ease: 'power2.inOut'}, .48)
        .fromTo(q('.cl-hero .cl-you'), {scale: 0, rotation: -30}, {scale: 1, rotation: -8, duration: .04, ease: 'back.out(4)'}, .75)
        .to(q('.cl-veil'), {opacity: 1, duration: .06}, .79)
        .fromTo(q('.cl-t'), {opacity: 0, scale: 1.8, filter: 'blur(10px)'}, {opacity: 1, scale: 1, filter: 'blur(0px)', stagger: .01, duration: .04, ease: 'power2.out'}, .8)
        .fromTo(q('.cl-foot > *'), {y: 24, autoAlpha: 0}, {y: 0, autoAlpha: 1, stagger: .02, duration: .04}, .9)
        .to({}, {duration: .06});
      gsap.to(q('.cl-beat'), {scale: 1.14, svgOrigin: '50 55', duration: .45, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 2, repeatDelay: .2});
    });
    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set(q('.cl-lede, .cl-hero'), {autoAlpha: 0}); gsap.set(q('.cl-you'), {rotation: -8});
      gsap.set(q('.cl-veil'), {opacity: 1});
      const slot = q('.cl-slot')[0];
      slot.classList.add('is-filled');
      return () => slot.classList.remove('is-filled');
    });
    return () => mm.revert();
  }, {scope: root});

  return <section ref={root} id="closing" className="cl" aria-labelledby="cl-title">
    <div className="cl-pin">
      <div className={'cl-wall' + (live ? ' is-live' : '')} aria-hidden={!live} inert={!live}>
        <div className="cl-slot"><button type="button" className="cl-pick" aria-label="Your cup" aria-expanded={pick?.i === -1} onClick={e => open(-1, e)}><Cup cup={cup} name={who} className="cl-slot-cup"><span className="cl-you">YOU</span></Cup></button></div>
        {WALL.map((c, i) => <figure key={i} className="cl-c" style={{rotate: c.tilt + 'deg'}}>
          <button type="button" className="cl-pick" aria-label={`${c.name}'s ${c.drink}`} aria-expanded={pick?.i === i} onClick={e => open(i, e)}><Cup cup={c.cup} name={c.name} /></button>
        </figure>)}
      </div>
      {pick && (() => {
        const mine = pick.i === -1, c = mine ? null : WALL[pick.i];
        const art = order?.config?.art;
        return <div ref={card} tabIndex={-1} role="dialog" aria-label={mine ? 'Your cup' : `${c.name}'s order`}
          className={'cl-card cl-card-' + (pick.mobile ? 'sheet' : pick.side)} style={pick.mobile ? undefined : {left: pick.x, top: pick.y}}>
          <button type="button" className="cl-card-x" aria-label="Close" onClick={close}>×</button>
          <Foam art={mine ? 0 : c.art} src={mine ? art : null} />
          <div className="cl-card-body">
            <p className="cl-card-time">{mine ? 'Just now' : `Today, ${c.time}`}</p>
            <h3>{mine ? (order ? `${who}'s` : 'Your spot') : `${c.name}'s`}<br />{mine ? (order ? drink : 'is waiting') : c.drink}</h3>
            <p className="cl-card-what">{mine ? (order?.summary?.replaceAll(' · ', ', ') || 'Build a cup to see yours here.') : [c.milk, ...c.extras].join(', ')}</p>
            <p className="cl-card-brew"><b>Brew:</b> {mine ? (order ? 'Looks good up there. Come back tomorrow.' : 'This spot is saved for you.') : c.quote}</p>
          </div>
        </div>;
      })()}
      <span className="cl-veil" aria-hidden="true" />

      <div className="cl-lede">
        <p className="cl-kicker">Last sip</p>
        <p className="cl-bottoms">Bottoms up, <bdi>{who}.</bdi></p>
        <p className="cl-pct" aria-hidden="true"><b>100%</b> of your {drink} left</p>
      </div>
      <span className="cl-slurp cl-slurp-1" aria-hidden="true">SLURP</span>
      <span className="cl-slurp cl-slurp-2" aria-hidden="true">SLUUURP</span>
      <span className="cl-slurp cl-slurp-3" aria-hidden="true">AHH.</span>

      <Cup cup={cup} name={who} className="cl-hero"><span className="cl-liquid" aria-hidden="true"><i className="cl-level" /></span><span className="cl-you" aria-hidden="true">YOU</span></Cup>

      <div className="cl-end">
        <h2 id="cl-title" className="cl-title" aria-label="See you again.">{TITLE.split(' ').map((w, wi) => <span key={wi} className="cl-w" aria-hidden="true">{[...w].map((c, i) => <span key={i} className={'cl-t' + (c === 'O' ? ' cl-t-o' : '')}>{c === 'O' ? <HeartO /> : c}</span>)}</span>)}</h2>
        <div className="cl-foot">
          <p>{(1283).toLocaleString('en')} cups on the wall today. Yours makes {(1284).toLocaleString('en')}.</p>
          <a className="cl-again" href="#build" onClick={onAnother}>Pour another</a>
        </div>
      </div>
    </div>
  </section>;
}
