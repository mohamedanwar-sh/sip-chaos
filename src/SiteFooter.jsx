import {useStamps} from './loyalty-store';
import {useLastOrder} from './order-store';
import {Underline} from './Seams';
import LineBrew from './LineBrew';
import Marker from './Marker';
import React, {useRef, useState} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import './site-footer.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const FAQ = [
  ['Do you deliver?', 'Yes, anywhere in Cairo, in two to three days. Or skip the wait and pick your bag up with your morning cup.'],
  ['Whole bean or ground?', 'Whole bean keeps longest. If you don’t own a grinder, pick Espresso or Filter and we grind it the day it ships.'],
  ['How fresh is it?', 'Every bag is roasted in the same week it leaves us. The roast date is stamped on the back.'],
  ['Can I return a bag?', 'If it’s unopened, bring it back within 14 days. If it’s opened and you hate it, tell Brew. He takes it personally.'],
];
const COLUMNS = [
  ['Order', [['Build your cup', '#build'], ['The counter', '#counter']]],
  ['Explore', [['The wall', '#closing'], ['Back to the top', '#top']]],
  ['Hours', [['Open daily, 7am-ish', '#closing'], ['Say hi', 'mailto:hello@sipchaos.coffee']]],
];

export function Faq() {
  return <section id="faq" className="faq" aria-labelledby="faq-title">
    <div className="faq-head"><p className="eyebrow">03 · Good questions</p><h2 id="faq-title">Before you<br /><Marker>order.</Marker></h2><LineBrew className="faq-brew" /></div>
    <div className="faq-list">{FAQ.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}<span aria-hidden="true" /></summary><p>{a}</p></details>)}</div>
  </section>;
}

export function Club() {
  const [sent, setSent] = useState(false);
  return <section id="club" className="club-cta" aria-labelledby="club-title">
    <img className="club-bean" width="480" height="749" src="/assets/characters/brew-poses/brew-pointing-480.webp" loading="lazy" decoding="async" alt="" aria-hidden="true" />
    <div className="club-copy">
      <p className="club-kicker">The Chaos Club</p>
      <h2 id="club-title">Get the chaos<br /><Marker>in your inbox.</Marker></h2>
      <p>One email a week. New drops first, a free cup on your birthday, zero spam. Brew promised.</p>
      <form className="club-form" onSubmit={e => { e.preventDefault(); setSent(true); }}>
        <label htmlFor="club-email" className="sr-only">Email address</label>
        <input id="club-email" type="email" required placeholder="you@email.com" autoComplete="email"
          aria-describedby="club-demo" onChange={() => setSent(false)} />
        <button type="submit">Join the club</button>
      </form>
      <small id="club-demo" role="status">{sent ? 'Demo only. No email saved or sent.' : 'Demo signup · try it with a sample email.'}</small>
    </div>
  </section>;
}

export default function SiteFooter() {
  const root = useRef();
  useGSAP(() => {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.footer-word span', {yPercent: 100}, {yPercent: 0, stagger: .04, duration: .8, ease: 'power3.out', scrollTrigger: {trigger: '.footer-word', start: 'top 95%', once: true}});
    });
  }, {scope: root});
  const order = useLastOrder();
  const stamps = useStamps();
  const now = new Date();
  const stamp = now.toLocaleDateString('en-GB', {day: '2-digit', month: 'short', year: 'numeric'});
  return <footer ref={root} className="site-footer">
    <div className="receipt" role="presentation">
      <div className="receipt-head"><img className="receipt-logo" src="/brand/sipchaos-logo.svg" alt="SIP CHAOS" width="1700" height="720" loading="lazy" /><span>{order ? `THANKS, ${order.who.toUpperCase()}` : 'THANKS FOR STOPPING BY'}</span><span>{stamp} · TABLE: THE INTERNET</span></div>
      <nav className="receipt-cols" aria-label="Footer">
        {COLUMNS.map(([title, links]) => <div key={title}><h3>{title}</h3><ul>{links.map(([label, href]) => <li key={label}><a href={href} {...(href.startsWith('http') ? {target: '_blank', rel: 'noreferrer'} : {})}><span>{label}<Underline /></span><i aria-hidden="true" /></a></li>)}</ul></div>)}
      </nav>
      {order && <div className="receipt-order"><span>1× {order.drink}</span><i aria-hidden="true" /><span>{order.total === 0 ? 'FREE' : order.total + ' EGP'}</span><small>{order.summary}</small></div>}
      <div className="receipt-order"><span>LOYALTY</span><i aria-hidden="true" /><span role="img" aria-label={stamps + ' of 5 stamps'}>{'●'.repeat(stamps)}{'○'.repeat(5 - stamps)}</span></div>
      <div className="receipt-total"><span>TOTAL CHAOS</span><b>100%</b></div>
      <div className="receipt-barcode" aria-hidden="true" />
      <p className="receipt-hand">open daily, 7am-ish till the last ollie.</p>
      <svg className="receipt-teeth" viewBox="0 0 440 20" preserveAspectRatio="none" aria-hidden="true"><path d={'M0 0H440V2' + Array.from({length: 40}, (_, i) => `L${440 - (i + 1) * 11} ${i % 2 ? 2 : 18}`).join('') + 'Z'} fill="#fff" /></svg>
    </div>
    <p className="footer-word" aria-hidden="true">{[...'SIP CHAOS'].map((c, i) => <span key={i}>{c === ' ' ? ' ' : c}</span>)}</p>
    <div className="footer-bar">
      <span>© {now.getFullYear()} SIP CHAOS. A concept coffee brand.</span>
      <span>Designed & built by <a href="https://www.linkedin.com/in/mohamedanwar-sh" target="_blank" rel="noreferrer">Mohamed Anwar</a></span>
      <a href="#top">Back to top ↑</a>
    </div>
  </footer>;
}
