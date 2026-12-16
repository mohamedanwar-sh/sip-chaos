import React, {useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import {LINES} from './LineBrew';
import './hero-d.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Which part of Brew each line belongs to, so the head can follow you and the cup can steam.
const PART = ['head','head','head','head','head','head','head','head','head','head','body','body','body','body','cup','cup','steam','body','body','body','body','body','body','body','body','body'];
// Follow the hand at the two cuff points while the upper arm stays still.
const arm = LINES[13][0];
const liftedArm = arm.replace('L666 322Q706 315 717 291', 'L651 288Q684 266 685 239').replace('L630 295', 'L607 278');
const group = part => LINES.map(([d, w], i) => PART[i] === part && <path key={i} className={i === 13 ? 'hx-arm' : undefined} d={d} strokeWidth={w} />);

// The O of CHAOS is a cup seen from above: rim, coffee, latte heart. Scrolling dives into the heart.
function CupO() {
  return <svg className="hx-o" viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="47" fill="currentColor" />
    <circle cx="50" cy="50" r="36" fill="#111" />
    <circle cx="50" cy="50" r="36" fill="none" stroke="#2424C8" strokeWidth="2" opacity=".55" />
    <path className="hx-heart" fill="currentColor" d="M50 70C38 61 30 54 30 45.5 30 39 35 34.5 40.6 34.5 45 34.5 48.2 37 50 40.5 51.8 37 55 34.5 59.4 34.5 65 34.5 70 39 70 45.5 70 54 62 61 50 70Z" />
  </svg>;
}

const WORD = [['S','I','P'], ['C','H','A','O','S']];

export default function HeroD() {
  const root = useRef(null);
  const sipTween = useRef(null);

  const {contextSafe} = useGSAP(() => {
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // 1. Brew draws himself, head first, while the letters slam in.
      const paths = q('.hx-brew path');
      const intro = gsap.timeline({defaults: {ease: 'power2.out'}});
      paths.forEach((p, i) => {
        const l = p.getTotalLength() + 2;
        gsap.set(p, {strokeDasharray: l, strokeDashoffset: l, opacity: 0});
        const at = .15 + i * .055;
        intro.set(p, {opacity: 1}, at).to(p, {strokeDashoffset: 0, duration: .9, ease: 'power1.inOut'}, at);
      });
      intro.from(q('.hx-l'), {yPercent: 110, rotate: () => gsap.utils.random(-8, 8), stagger: .05, duration: .8, ease: 'back.out(1.6)'}, 0)
        .from(q('.hx-o'), {scale: 0, rotate: -180, duration: 1, ease: 'back.out(1.4)'}, .35)
        .from(q('.hx-tag, .hx-cta, .hx-top, .hx-cue'), {y: 24, opacity: 0, stagger: .08, duration: .6}, 1.2);

      // 2. Steam keeps rising.
      const steam = q('.hx-steam path')[0];
      if (steam) {
        const l = steam.getTotalLength();
        intro.add(() => {
          gsap.fromTo(steam, {strokeDasharray: `${l * .55} ${l}`, strokeDashoffset: l * .55},
            {strokeDashoffset: -l, duration: 2.4, ease: 'none', repeat: -1});
        });
      }
      // a slow breath
      gsap.to(q('.hx-brew-inner'), {y: -6, duration: 2.2, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 2});

      // 3. Scroll: Brew steps aside, the camera dives into the latte heart, the heart becomes the next page.
      const word = q('.hx-word')[0], heart = q('.hx-heart')[0];
      const stage = q('.hx-stage')[0];
      // Measured from layout boxes, so the intro's moving letters don't throw the aim off.
      const oEl = q('.hx-l-o')[0], wrap = q('.hx-word-wrap')[0];
      const local = () => [oEl.offsetLeft - word.offsetLeft + oEl.offsetWidth * .5, oEl.offsetTop - word.offsetTop + oEl.offsetHeight * .53];
      const hc = () => { const w = wrap.getBoundingClientRect(), [x, y] = local(); return [w.left + word.offsetLeft + x, w.top + word.offsetTop + y]; };
      const origin = () => { const [x, y] = local(); return `${x}px ${y}px`; };
      const toCenter = axis => () => { const s = stage.getBoundingClientRect(), [x, y] = hc();
        return axis === 'x' ? s.left + s.width / 2 - x : s.top + s.height / 2 - y; };
      const headerH = () => document.querySelector('.site-header')?.offsetHeight || 0;
      const dive = gsap.timeline({scrollTrigger: {trigger: root.current, start: () => `top ${headerH()}px`, end: '+=130%', pin: '.hx-stage', scrub: .7, invalidateOnRefresh: true}});
      dive.to(q('.hx-brew'), {yPercent: 70, xPercent: -30, rotate: -14, opacity: 0, ease: 'power2.in', duration: .35}, 0)
        .to(q('.hx-tag, .hx-cta, .hx-top, .hx-cue'), {opacity: 0, y: 30, duration: .2}, 0)
        .set(q('.hx-brew, .hx-cta'), {visibility: 'hidden'}, .36)
        .set(word, {transformOrigin: origin}, 0)
        .to(word, {x: toCenter('x'), y: toCenter('y'), ease: 'power2.inOut', duration: .6}, .05)
        .to(word, {scale: () => Math.max(70, Math.hypot(innerWidth, innerHeight) * 3.4 / (oEl.offsetWidth * .4)), ease: 'power3.in', duration: .95}, .15)
        .to(q('.hx-l:not(.hx-l-o)'), {opacity: 0, duration: .25}, .5)
        .to(q('.hx-cream'), {opacity: 1, duration: .1, ease: 'none'}, .95)
        // once the page is cream, drop the giant letters: phones can't paint a word scaled this far and show blue instead
        .set(word, {autoAlpha: 0, scale: 1}, 1.06);
    });

    // 4. Desktop: Brew watches the cursor, the letters lean away from it.
    mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
      const head = q('.hx-head')[0];
      gsap.set(head, {svgOrigin: '430 300'});
      const turn = gsap.quickTo(head, 'rotation', {duration: .6, ease: 'power3.out'});
      const bx = gsap.quickTo(q('.hx-brew-inner')[0], 'x', {duration: .9, ease: 'power3.out'});
      const wx = gsap.quickTo(q('.hx-word-wrap')[0], 'x', {duration: 1.1, ease: 'power3.out'});
      const wy = gsap.quickTo(q('.hx-word-wrap')[0], 'y', {duration: 1.1, ease: 'power3.out'});
      const move = e => {
        const r = root.current.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
        turn(gsap.utils.clamp(-14, 14, nx * 30 + ny * 8)); bx(nx * 18); wx(nx * -26); wy(ny * -14);
      };
      const leave = () => { turn(0); bx(0); wx(0); wy(0); };
      root.current.addEventListener('pointermove', move);
      root.current.addEventListener('pointerleave', leave);
      return () => { root.current?.removeEventListener('pointermove', move); root.current?.removeEventListener('pointerleave', leave); };
    });
    return () => mm.revert();
  }, {scope: root});

  // Click Brew: he takes a sip.
  const sip = contextSafe(() => {
    const q = gsap.utils.selector(root);
    if (sipTween.current?.isActive()) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sipTween.current = gsap.timeline().set(q('.hx-ahh'), {opacity: 1, y: 0})
        .set(q('.hx-ahh'), {opacity: 0}, 1.3);
      return;
    }
    sipTween.current = gsap.timeline()
      .to(q('.hx-nod'), {svgOrigin: '430 300', rotation: -12, duration: .18, ease: 'power2.out', overwrite: 'auto'})
      .to(q('.hx-cupg'), {y: -26, x: -40, rotation: -24, svgOrigin: '660 260', duration: .22, ease: 'power2.out'}, 0)
      .to(q('.hx-arm'), {attr: {d: liftedArm}, duration: .22, ease: 'power2.out'}, 0)
      .to(q('.hx-arm'), {attr: {d: arm}, duration: .5, ease: 'back.out(2)'}, .55)
      .to(q('.hx-cupg'), {y: 0, x: 0, rotation: 0, duration: .5, ease: 'back.out(2)'}, .55)
      .to(q('.hx-nod'), {rotation: 0, duration: .5, ease: 'back.out(2)'}, .55)
      .fromTo(q('.hx-ahh'), {scale: .2, opacity: 0, y: 0, rotate: -20}, {scale: 1, opacity: 1, rotate: -6, duration: .4, ease: 'back.out(2.5)'}, .3)
      .to(q('.hx-ahh'), {opacity: 0, y: -30, duration: .4}, 1.5);
  });

  return <section ref={root} id="hero-d" className="hx" aria-labelledby="hd-title">
    <div className="hx-stage">
      <div className="hx-top"><span>Good coffee. Beautiful chaos.</span><span>Est. 7am-ish · Cairo</span></div>

      <div className="hx-word-wrap">
        <h1 id="hd-title" className="hx-word" aria-label="SIP CHAOS">
          {WORD.map((w, k) => <span key={k} className="hx-line" aria-hidden="true">
            {w.map((c, i) => c === 'O'
              ? <span key={i} className="hx-l hx-l-o"><CupO /></span>
              : <span key={i} className="hx-l">{c}</span>)}
          </span>)}
        </h1>
      </div>

      <button type="button" className="hx-brew" onClick={sip} aria-label="Brew. Click him, he'll take a sip.">
        <span className="hx-brew-inner">
          <span className="hx-fill" aria-hidden="true" />
          <svg className="hx-svg" viewBox="140 0 680 1035" fill="none" stroke="currentColor" strokeWidth="9.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
            <g className="hx-body">{group('body')}</g>
            <g className="hx-cupg">{group('cup')}<g className="hx-steam">{group('steam')}</g></g>
            <g className="hx-nod"><g className="hx-head">{group('head')}</g></g>
          </svg>
          <span className="hx-ahh" aria-hidden="true">AHH.</span>
        </span>
      </button>

      <p className="hx-tag">One barista. <br />One bad habit.</p>
      <div className="hx-cta">
        <a className="hx-primary" href="#build">Build your cup</a>
        <a href="#counter">Meet Brew</a>
      </div>
      <span className="hx-cue" aria-hidden="true">scroll to dive in ↓</span>
      <span className="hx-cream" aria-hidden="true" />
    </div>
  </section>;
}
