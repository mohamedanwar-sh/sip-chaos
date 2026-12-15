import {SkateTrail, Steam} from './Seams';
import Marker from './Marker';
import React,{useRef} from 'react';
import gsap from 'gsap';
import {useGSAP} from '@gsap/react';
import './counter.css';

gsap.registerPlugin(useGSAP);

// The kiosk scene on its own. The cups now live in the menu's drink switcher.
export default function Counter(){
  const root=useRef();
  useGSAP(()=>{
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
      gsap.fromTo('.counter-scene',{clipPath:'circle(3% at 50% 50%)',scale:.82},{clipPath:'circle(75% at 50% 50%)',scale:1,ease:'power2.inOut',scrollTrigger:{trigger:'.counter-scene',start:'top 95%',end:'center 55%',scrub:.6}});
      gsap.from('.counter h2',{y:40,opacity:0,duration:.8,ease:'power3.out',scrollTrigger:{trigger:root.current,start:'top 75%',once:true}});
    });
  },{scope:root});
  return <section ref={root} id="counter" className="counter" aria-labelledby="counter-title" data-ready="true">
    <SkateTrail />
    <span id="crew" className="counter-anchor" aria-hidden="true"/>
    <h2 id="counter-title">Welcome to <Marker>the counter.</Marker></h2>
    <div className="counter-route">
      <div className="counter-scene">
        <img src="/assets/v2/kiosk-day.webp" srcSet="/assets/v2/kiosk-day-640.webp 640w, /assets/v2/kiosk-day-960.webp 960w, /assets/v2/kiosk-day.webp 1672w" sizes="(max-width:1000px) 100vw, 1000px" width="1672" height="941" loading="lazy" decoding="async" alt="The SIP CHAOS street kiosk in the morning, with Brew behind the counter holding a cup."/>
      </div>
      <div className="counter-actions"><a href="#build">Build your cup <span aria-hidden="true">→</span></a></div>
      <Steam />
    </div>
  </section>;
}
