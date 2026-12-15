import React, {useRef} from 'react';
import gsap from 'gsap';
import {useGSAP} from '@gsap/react';
import './manifesto.css';

const phrases = [
  ['Poured for the ones who run late.'],
  ['No'], ['snob talk.', 'strike'],
  ['No'], ['burnt beans.', 'strike'],
  ['No'], ['20-minute lines.', 'strike'],
  ['Just'], ['coffee done right.', 'finish'],
];

export default function Manifesto() {
  const root = useRef(null);
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference) and (min-height: 580px) and (prefers-contrast: no-preference) and (forced-colors: none)', () => {
      const section = root.current;
      const tl = gsap.timeline({scrollTrigger: {
        trigger: section, start: 'top 74px', end: 'bottom bottom', scrub: .16,
      }});
      const words = [...section.querySelectorAll('.word')];
      tl.from(words, {opacity: .5, duration: 1.35, stagger: 1, ease: 'none'});
      section.querySelectorAll('.strike').forEach(group => {
        const start = words.indexOf(group.querySelector('.word'));
        tl.from(group.querySelector('path'), {strokeDashoffset: 1.06, duration: 1.85}, start + .75);
      });
      const finish = section.querySelector('.finish');
      tl.from(finish, {'--sweep': '0%', duration: 3, ease: 'none'}, words.length - 3);
      tl.to({}, {duration: 2});
    });
    return () => media.revert();
  }, {scope: root});

  return <section ref={root} className="manifesto" aria-labelledby="promise-title">
    <div className="promise street-paper">
      <h2 id="promise-title">Who Brew pours for</h2>
      <p className="sr-only">{phrases.map(([text]) => text).join(' ')}</p>
      <p aria-hidden="true">{phrases.map(([text, kind], i) => <React.Fragment key={text+i}>
        {i > 0 && ' '}<span className={kind}>
          {text.split(' ').map((word, n) => <React.Fragment key={n}>
            {n > 0 && ' '}<span className="word">{word}</span>
          </React.Fragment>)}
          {kind === 'strike' && <svg aria-hidden="true" viewBox="0 0 200 14" preserveAspectRatio="none">
            <path pathLength="1" strokeDasharray="1 2" d="M3 11 Q65 5 110 6 T197 3" />
          </svg>}
          {kind === 'finish' && <span aria-hidden="true" className="marker-ink">{text}</span>}
        </span>
      </React.Fragment>)}</p>
    </div>
  </section>;
}
