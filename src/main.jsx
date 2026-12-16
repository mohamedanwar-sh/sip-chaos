import Manifesto from './Manifesto';
import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import HeroD from './HeroD';
import Counter from './Counter';
import {flyToBag} from './cup-flight';
import BuildCup from './BuildCup';
import SiteFooter from './SiteFooter';
import Closing from './Closing';
import BrewPeek from './BrewPeek';
import useInitialAnchor from './useInitialAnchor';
import {useCart, cartCount, cartTotal, cartRemove, cartLine, egp} from './cart-store';
import {Analytics} from '@vercel/analytics/react';
import './fonts.css';
import './style.css';
import './site.css';
import './paper.css';
import {Spill, Tape, Falling, StreetTools, Underline} from './Seams';
import './seams.css';
import './mobile.css';

gsap.registerPlugin(ScrollTrigger);

const NAV = [['The counter', '#counter'], ['Build your cup', '#build'], ['The wall', '#closing']];

function Mark() {
  return <a className="mark" href="#top" aria-label="SIP CHAOS home"><img src="/brand/sipchaos-logo.svg" alt="SIP CHAOS" width="1700" height="720" /></a>;
}

function BagDrawer({open, onClose}) {
  const cart = useCart();
  const items = Object.entries(cart);
  const [review, setReview] = useState(false);
  const closeButton = useRef(null);
  const dialog = useRef(null);
  useEffect(() => {
    const el = dialog.current;
    if (!open) return;
    setReview(false);
    el.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      el.close();
      document.body.style.overflow = overflow;
    };
  }, [open]);

  function cycleFocus(e) {
    if (e.key !== 'Tab') return;
    const buttons = [...dialog.current.querySelectorAll('button:enabled')];
    const edge = e.shiftKey ? buttons[0] : buttons.at(-1);
    if (e.target === edge || !buttons.includes(e.target)) {
      e.preventDefault();
      (e.shiftKey ? buttons.at(-1) : buttons[0]).focus();
    }
  }
  return <dialog ref={dialog} className="drawer" aria-labelledby="drawer-title"
    onCancel={onClose} onKeyDown={cycleFocus} onClick={e => { if (e.target === dialog.current) onClose(); }}>
    <div className="drawer-panel">
      <div className="drawer-head">
        <h2 id="drawer-title" aria-live="polite">{review ? 'Order preview' : 'Your bag'}</h2>
        <button ref={closeButton} onClick={onClose} aria-label="Close bag">×</button>
      </div>
      {items.length ? <ul className="drawer-items">{items.map(([id, n]) => {
        const {name, price, grind} = cartLine(id);
        return <li key={id}>
          <span>{name}{grind && <small>{grind}</small>}</span>
          <span className="drawer-qty">
            {!review && <button onClick={() => {
              if (n === 1) closeButton.current.focus();
              cartRemove(id);
            }} aria-label={`Remove one ${name} ${grind || ''}`}>−</button>}
            <b>×{n}</b>
          </span>
          <span>{price === 0 ? 'FREE' : egp(price * n)}</span>
        </li>;
      })}</ul> : <p className="drawer-empty">Nothing here yet. Brew is judging, quietly.</p>}
      <div className="drawer-foot">
        <div><span>Total</span><b>{egp(cartTotal(cart))}</b></div>
        <button className="drawer-checkout" disabled={!items.length} onClick={() => setReview(!review)}>
          {review ? 'Edit bag' : 'Review order'}
        </button>
        <small>Demo store · no order is sent or payment taken.</small>
      </div>
    </div>
  </dialog>;
}

function Header({pendingFlight}) {
  const cart = useCart();
  const count = cartCount(cart);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const nav = useRef(null);
  const burger = useRef(null);
  useEffect(() => {
    if (!menu) return;
    nav.current.querySelector('a').focus({preventScroll: true});
    const escape = e => {
      if (e.key === 'Escape') {
        setMenu(false);
        burger.current.focus();
      }
    };
    const outside = e => {
      if (!nav.current.contains(e.target) && !burger.current.contains(e.target)) setMenu(false);
    };
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [menu]);
  const badge = useRef();
  const last = useRef(count);
  useLayoutEffect(() => {
    const previous = last.current;
    last.current = count;
    const flight = pendingFlight.current;
    pendingFlight.current = null;
    if (count <= previous || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (flight) return flyToBag(flight, badge.current, previous);
    const bounce = gsap.fromTo(badge.current, {scale: 1}, {scale: 1.6, duration: .16, yoyo: true, repeat: 1, ease: 'back.out(3)'});
    return () => bounce.revert();
  }, [count, pendingFlight]);
  return <>
    <header className="site-header">
      <Mark />
      <nav id="main-nav" ref={nav} className={'site-nav' + (menu ? ' is-open' : '')} aria-label="Main">
        {NAV.map(([l, h]) => <a key={h} href={h} onClick={() => setMenu(false)}>{l}<Underline /></a>)}
      </nav>
      <div className="header-actions">
        <a className="header-order" href="#build">Order now</a>
        <button className="header-bag" onClick={() => setOpen(true)} aria-label={`Open bag, ${count} ${count === 1 ? 'item' : 'items'}`}>Bag <b ref={badge} aria-hidden="true"><span>{count}</span></b></button>
        <span className="sr-only" role="status">{count} {count === 1 ? 'item' : 'items'} in your bag</span>
        <button ref={burger} aria-controls="main-nav" className="header-burger" aria-expanded={menu} aria-label="Menu" onClick={() => setMenu(m => !m)}><i /><i /></button>
      </div>
    </header>
    <BagDrawer open={open} onClose={() => setOpen(false)} />
  </>;
}

function App() {
  useInitialAnchor();
  const pendingFlight = useRef(null);
  const builder = useRef(null);
  return <div id="top">
    <a className="skip" href="#main">Skip to content</a>
    <Header pendingFlight={pendingFlight} />
    <main id="main">
      <HeroD />
      <Spill />
      <Manifesto />
      <Counter />
      <BuildCup ref={builder} pendingFlight={pendingFlight} />
      <Tape />
      <Closing onAnother={() => builder.current?.another()} />
      <Falling />
    </main>
    <SiteFooter />
    <StreetTools />
    <BrewPeek />
    <Analytics />
  </div>;
}

// Native fragment navigation preserves history, deep links and skip-link focus.
createRoot(document.getElementById('root')).render(<App />);
