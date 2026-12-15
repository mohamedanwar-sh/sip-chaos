import React from 'react';

const messages = [
  "Free cup claimed. Let's go again.",
  "Four more and Brew's buying.",
  "Three more and Brew's buying.",
  "Two more and Brew's buying.",
  "One more and Brew's buying.",
  "Card's full. Next one's free!",
];

export default function StampCard({count}) {
  return <div className="bc-loyalty">
    <div className="bc-marks" aria-hidden="true">
      {[1,2,3,4,5].map(n => <svg key={n} viewBox="0 0 40 40" className={n === count ? 'bc-press' : ''}>
        <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeWidth={n <= count ? 4 : 1.5} strokeDasharray={n > count ? '3 3' : undefined} />
        {n <= count && <path fill="currentColor" d="M20 29C18 27 10 22 10 17A5.4 5.4 0 0 1 20 14A5.4 5.4 0 0 1 30 17Q30 22 20 29Z"/>}
      </svg>)}
      {count === 5 && Array.from({length:12}, (_, i) =>
        <i key={i} style={{'--angle': (i * 30) + 'deg', '--reach': (i % 2 ? -74 : -98) + 'px'}}>♥</i>)}
    </div>
    {count} of 5 — {messages[count]}
  </div>;
}
