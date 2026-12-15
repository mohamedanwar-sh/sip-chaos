import React, {useEffect, useRef, useState} from 'react';
import './brew-peek.css';

// Brew lives on the page: he pops up from the bottom-left corner the first time you reach a
// section, says one line, and ducks out. Leave the page alone for a while and he dozes off.
const LINES = [
  ['#counter', "That's my kiosk. Cute, right?"],
  ['#build', 'Okay. Make it yours.'],
  ['#closing', 'Everyone leaves a cup here.'],
  ['.site-footer', 'Leaving already? Rude.'],
];
const IDLE_MS = 22000, SHOW_MS = 2800;

export default function BrewPeek() {
  const [say, setSay] = useState(null); // {text, sleepy}
  const hide = useRef(0), idle = useRef(0), naps = useRef(0);

  useEffect(() => {
    const show = (text, sleepy = false, ms = SHOW_MS) => {
      clearTimeout(hide.current);
      setSay({text, sleepy, k: Math.random()});
      if (ms) hide.current = setTimeout(() => setSay(null), ms);
    };
    const seen = new Set();
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (!e.isIntersecting || seen.has(e.target)) continue;
        seen.add(e.target); io.unobserve(e.target);
        show(LINES.find(([sel]) => e.target.matches(sel))[1]);
      }
    }, {rootMargin: '0px 0px -45% 0px'});
    LINES.forEach(([sel]) => { const el = document.querySelector(sel); el && io.observe(el); });

    const wake = () => {
      clearTimeout(idle.current);
      setSay(s => (s?.sleepy ? null : s));
      if (naps.current < 2) idle.current = setTimeout(() => { naps.current++; show('Zzz… still there?', true, 0); }, IDLE_MS);
    };
    const evs = ['scroll', 'pointerdown', 'pointermove', 'keydown', 'touchstart'];
    evs.forEach(ev => addEventListener(ev, wake, {passive: true}));
    wake();
    return () => { io.disconnect(); clearTimeout(hide.current); clearTimeout(idle.current); evs.forEach(ev => removeEventListener(ev, wake)); };
  }, []);

  return <div className={'bp' + (say ? ' is-out' : '') + (say?.sleepy ? ' is-sleepy' : '')} aria-hidden="true">
    <img src="/assets/v2/brew-wave-480.webp" width="465" height="700" alt="" decoding="async" loading="lazy" />
    {say && <p key={say.k} className="bp-say">{say.text}</p>}
  </div>;
}
