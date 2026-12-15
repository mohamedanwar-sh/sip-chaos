import React, {useLayoutEffect, useRef} from 'react';
import gsap from 'gsap';
import {useGSAP} from '@gsap/react';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Normalized stroke lengths keep the scrub independent of screen width.
function Seam({kind, children}) {
  const root = useRef(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const el = root.current;
      const tl = gsap.timeline({scrollTrigger: {
        trigger: el, start: 'top 98%', end: kind === 'steam' ? 'bottom 70%' : 'bottom 62%',
        scrub: .16,
      }});
      tl.from(el.querySelectorAll('[data-draw]'), {strokeDashoffset: 1.02, ease:'none', stagger:kind === 'steam' ? 0 : .08, duration:1}, 0);
      if (kind === 'fall') tl.from('.street-drop', {y:-32, rotation:-16, duration:.85, stagger:.11, ease:'sine.inOut'}, 0);
    });
    return () => mm.revert();
  }, {scope:root});
  return <div ref={root} className={'seam seam-' + kind} aria-hidden="true">{children}</div>;
}

const draw = {'data-draw':'', pathLength:1, strokeDasharray:'1 2'};
const spill = 'M-4 27 C75 45 114 19 140 22 Q155 23 156 36 Q166 41 181 35 Q181 17 206 18 Q240 17 241 40 Q254 46 268 40 Q268 19 288 26 S406 49 530 28 C696 -6 745 49 889 31 S1022 8 1120 27 Q1173 36 1174 45 Q1190 52 1207 45 Q1208 36 1232 39 Q1340 51 1444 20';
export function Spill() {
  return <Seam kind="spill">
    <svg viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true">
      <path d={spill + ' V-5 H-4Z'} fill="currentColor" stroke="none"/>
      <path {...draw} d={spill}/>
      <path {...draw} className="drip" d="M169 24 Q168 30 169 46"/>
      <path {...draw} className="drip" d="M255 29 Q252 45 255 76"/>
      <path {...draw} className="drip" d="M1190 38 Q1194 43 1192 62"/>
    </svg>
  </Seam>;
}

function Trail({id, d, box, children}) {
  return <svg viewBox={box} preserveAspectRatio="none" aria-hidden="true">
    <defs><mask id={id}><path {...draw} d={d} stroke="white" strokeWidth="14"/></mask></defs>
    <path d={d} mask={'url(#' + id + ')'} strokeDasharray="6 12"/>
    {children}
  </svg>;
}

export function SkateTrail() {
  return <Seam kind="skate">
    <Trail id="skid-trail" box="0 0 520 255" d="M511 9 C432 58 214 -6 101 62 C21 110 71 165 112 129 C159 88 59 66 26 138 Q-3 210 168 233">
      <path {...draw} d="M149 223 Q172 231 199 227 M152 239 Q183 245 210 237"/>
    </Trail>
    <Trail id="skid-mobile" box="0 0 180 222" d="M175 7C149 51 32 25 16 81 C5 119 50 114 46 95 C40 65 0 97 10 155 Q16 183 60 205">
      <path {...draw} d="M50 193 Q60 201 73 201 M43 205L69 213"/>
    </Trail>
  </Seam>;
}

export function Steam() {
  const svg = useRef(null);
  useLayoutEffect(() => {
    const el = svg.current;
    const scene = el.closest('.counter-route').querySelector('.counter-scene');
    const layout = () => {
      // Layout dimensions ignore the kiosk's animated reveal transform.
      const w = el.clientWidth, h = el.clientHeight;
      const k = scene.offsetWidth, y = scene.offsetHeight * .43;
      const x = w / 2 + k * .089, r = w * .91, bottom = h - 18;
      const loop = Math.min(51, w * .063);
      const d = [
        `M${x} ${y} c${k*.035} ${-k*.025} ${k*.074} ${k*.049} ${k*.116} 0`,
        `C${r} ${y-k*.15} ${w*.99} ${y+k*.09} ${r} ${y+k*.18}`,
        `S${w*.72} ${bottom-76} ${r-loop} ${bottom-95}`,
        `c${loop*2} ${-loop} ${-loop} ${-loop*2} ${-loop*.6} 0`,
        `C${r} ${bottom+38} ${w*.38} ${bottom-109} ${w < 800 ? w*.40 : w*.23} ${bottom}`,
      ].join(' ');
      el.querySelectorAll('path').forEach(path => path.setAttribute('d', d));
    };
    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return <Seam kind="steam">
    <svg ref={svg} aria-hidden="true">
      <path {...draw} className="steam-keyline"/>
      <path {...draw}/>
    </svg>
  </Seam>;
}

const copy = 'POURED ✦ NAMED ✦ STAMPED ✦ ON THE WALL ✦ ';
export function Tape() {
  return <Seam kind="tape">
    <Trail id="shelf-trail" box="0 0 160 110" d="M17 2 C-2 83 136 28 143 104"/>
    <div className="street-tape"><div>
      {[0,1].map(i => <span key={i}>{copy.repeat(3)}</span>)}
    </div></div>
  </Seam>;
}

const crown = 'M3 11L13 18 20 4 27 17 37 9 34 32Q19 30 6 33Z';
const heart = 'M20 35C-11 15 10 -2 20 13C30 -4 52 13 20 35Z';
const bean = 'M9 33C-6 20 21 -6 33 8C44 21 22 44 9 33ZM10 33C29 27 13 13 32 8';
export function Falling() {
  return <Seam kind="fall">
    {[crown,heart,bean,crown].map((d,i) => <svg className="street-drop" key={i} viewBox="0 0 40 40" aria-hidden="true">
      <path {...draw} d={d}/>
    </svg>)}
  </Seam>;
}

export function Underline() {
  return <svg className="street-underline" viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden="true">
    <path pathLength="1" d="M2 7Q49 0 80 4T118 5"/>
  </svg>;
}

// Let the native pointer do the pointing. The tiny wake goes idle between movements.
function CursorSteam() {
  const root = useRef(null);
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add('(hover:hover) and (pointer:fine) and (not (any-pointer:coarse)) and (prefers-reduced-motion:no-preference)', () => {
      const dots = Array.from(root.current.children);
      let raf, last = 0;
      const points = dots.map(() => ({x:0,y:0}));
      let x, y;
      const paint = now => {
        const fade = Math.max(0, 1 - (now - last) / 260);
        dots.forEach((dot,i) => {
          const prev = points[i-1] || {x,y}, point = points[i];
          point.x += (prev.x - point.x) * .36;
          point.y += (prev.y - point.y) * .36;
          dot.style.transform = `translate3d(${point.x}px,${point.y - i*4 - (1-fade)*12}px,0) scale(${1-i*.2})`;
          dot.style.opacity = fade * (.62-i*.14);
        });
        raf = fade ? requestAnimationFrame(paint) : 0;
      };
      const move = e => {
        if (e.pointerType !== 'mouse' || e.buttons) return;
        x = e.clientX - 5; y = e.clientY - 6; last = performance.now();
        if (!raf) {
          points.forEach(p => {p.x=x;p.y=y;});
          raf = requestAnimationFrame(paint);
        }
      };
      window.addEventListener('pointermove', move, {passive:true});
      return () => {
        window.removeEventListener('pointermove', move);
        cancelAnimationFrame(raf);
        dots.forEach(dot => dot.removeAttribute('style'));
      };
    });
    return () => media.revert();
  }, {scope:root});
  return <div ref={root} className="street-cursor" aria-hidden="true"><i/><i/><i/><i/></div>;
}

export function StreetTools() {
  const cup = useRef(null);
  useLayoutEffect(() => {
    const button = cup.current;
    let observer, pastHero = false;
    const covered = new Set();
    const show = () => { button.hidden = !pastHero || covered.size > 0; };
    const hero = new IntersectionObserver(([entry]) => {
      pastHero = entry.boundingClientRect.bottom <= 0;
      show();
    });
    hero.observe(document.getElementById('hero-d'));
    // Watch only the small corner occupied by the control, including its steam.
    const watch = () => {
      observer?.disconnect();
      covered.clear();
      observer = new IntersectionObserver(entries => {
        for (const e of entries) {
          if (e.isIntersecting) covered.add(e.target);
          else covered.delete(e.target);
        }
        show();
      }, {rootMargin:`-${Math.max(0,innerHeight-92)}px 0px 0px -${Math.max(0,innerWidth-70)}px`});
      document.querySelectorAll('main :is(a,button,input,h2,p:not(.sr-only),legend),.bc-stage,.receipt,.footer-bar,.footer-word,.street-tape,.cl-pin,.counter-scene,.street-drop').forEach(el=>observer.observe(el));
    };
    watch();
    window.addEventListener('resize',watch);
    return () => {observer.disconnect();hero.disconnect();window.removeEventListener('resize',watch);};
  }, []);
  const up = () => {
    const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
    if (!reduced) cup.current.querySelectorAll('.top-steam').forEach((line,i) =>
      line.animate([{transform:'translateY(4px)',opacity:0},{opacity:1,offset:.35},{transform:'translateY(-10px)',opacity:0}],{duration:540,delay:i*70}));
    document.querySelector('.site-header .mark').focus({preventScroll:true});
    if (location.hash) history.replaceState(history.state, '', '#top');
    window.scrollTo({top:0,behavior:reduced?'instant':'smooth'});
  };
  return <>
    <button ref={cup} hidden className="street-top" type="button" onClick={up} aria-label="Back to top">
      <svg viewBox="0 0 44 44" aria-hidden="true">
        <path d="M10 15L12 31Q12 36 21 36T30 31L32 15ZM32 18Q43 16 37 25Q35 28 31 27M16 25L21 20 26 25M21 21L21 30"/>
        <path className="top-steam" d="M17 10C10 4 23 3 16 -4"/>
        <path className="top-steam" d="M25 10C18 3 31 2 24 -6"/>
      </svg>
    </button>
    <CursorSteam/>
  </>;
}
