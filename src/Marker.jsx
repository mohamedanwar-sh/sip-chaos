import React, {useRef} from 'react';
import gsap from 'gsap';
import {useGSAP} from '@gsap/react';
import './marker.css';

export default function Marker({children}) {
  const ref = useRef(null);
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(ref.current.firstElementChild, {
        clipPath:'inset(0 100% 0 0)', duration:.63, ease:'power2.out',
        scrollTrigger:{trigger:ref.current, start:'top 90%', once:true},
      });
    });
    return () => media.revert();
  }, {scope:ref});
  return <span className="title-mark" ref={ref}>{children}<span aria-hidden="true">{children}</span></span>;
}
