import { gsap } from 'gsap';
import drawing from './brew.svg?raw';
import './film.css';

const vertical = new URLSearchParams(location.search).get('format') !== 'wide';
const [W,H] = vertical ? [1080,1920] : [1920,1080];
const blue = '#2424c8', cream = '#f5f1e8';
const duration = 15;
const frames = Array.from({length:24}, (_,i) =>
  '/assets/cups/A-' + String(i).padStart(2,'0') + '-800.webp');
const bag = '/assets/bags/bag-brew-front.webp';
const logo = '/brand/sipchaos-logo.svg';
const mark = '/brand/sipchaos-brandmark.svg';
const host = document.querySelector('#film');
window.film = {duration, ready:false};

function product(id, first, last, src, width, height) {
  const tx = vertical ? 540 : 150;
  const ty = vertical ? 442 : 510;
  const font = vertical ? (id==='cup'?242:212) : (id==='cup'?245:210);
  const [cx,cy] = vertical ? [540,id==='bag'?1152:1135] : [1395,513];
  return `<g id="${id}">
    <g transform="translate(${tx} ${ty})">
      <g class="headline" fill="${cream}" text-anchor="${vertical?'middle':'start'}" style="font-size:${font}px">
        <text id="${id}First">${first}</text>
        <text id="${id}Last" y="${font*.83}">${last}</text>
      </g>
    </g>
    <g transform="translate(${cx} ${cy})">
      <ellipse id="${id}Shadow" cy="${vertical?418:432}" rx="244" ry="22" fill="#111" opacity=".24"/>
      <g id="${id}Item">
        <image id="${id}Image" href="${src}" x="${-width/2}" y="${-height/2}" width="${width}" height="${height}"/>
      </g>
      <g id="${id}Rays" transform="translate(${vertical?290:310} -262) rotate(8)" stroke="${cream}" fill="none" stroke-linecap="round" stroke-width="14">
        <path d="M0 0 Q10 -28 16 -62 M28 14 L82 -30 M45 42 L102 36"/>
      </g>
    </g>
  </g>`;
}

host.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Brew takes a sip. Good coffee. Beautiful chaos. See you tomorrow.">
  <rect width="100%" height="100%" fill="${cream}"/>
  <g id="portrait" color="${blue}">
    ${drawing}
    <text id="ah" class="note" font-size="65" text-anchor="middle" fill="${blue}">ahh</text>
  </g>
  <path id="blueWipe" fill="${blue}"/>
  ${product('cup','Good','coffee.',frames[0],vertical?746:794,vertical?932.5:992.5)}
  ${product('bag','Beautiful','chaos.',bag,vertical?548:570,vertical?765:815)}
  <path id="creamWipe" fill="${cream}"/>
  <g transform="translate(${W/2} ${vertical?842:466}) scale(${vertical?.492:.644})">
    <g id="lockup">
      <image id="stamp" href="${mark}" width="739" height="720" x="-881" y="-360"/>
      <image id="logo" href="${logo}" width="1762" height="720" x="-881" y="-360"/>
    </g>
  </g>
  <text id="signoff" class="note" fill="#111" font-size="${vertical?64:72}" text-anchor="middle" x="${W/2}" y="${vertical?1178:837}">See you tomorrow.</text>
</svg>`;

const el = id => document.getElementById(id);
const attr = (id,key,value) => el(id).setAttribute(key,value);
const move = (id,x=0,y=0,s=1,r=0) =>
  attr(id,'transform',`translate(${x} ${y}) rotate(${r}) scale(${s})`);
const opacity = (id,v) => attr(id,'opacity',v);
const visible = (id,on) => attr(id,'display',on?'inline':'none');
const clamp = gsap.utils.clamp(0,1);
const lerp = (a,b,t) => a+(b-a)*t;

// Every channel is sampled from this one clock. No callbacks accumulate state.
const tl = gsap.timeline({paused:true});
const state = {};
function channel(key,start,length,from=0,to=1,ease='power2.inOut') {
  state[key] = from;
  tl.to(state,{[key]:to,duration:length,ease},start);
}
channel('time',0,15,0,15,'none');
channel('draw',0,2.85,0,1,'none');
channel('pull',.68,1.94,0,1,'power2.inOut');
channel('fill',2.94,.72);
channel('push',3.25,.93);
channel('lift',3.68,.75,0,1,'sine.inOut');
tl.to(state,{lift:0,duration:.68,ease:'power2.inOut'},4.77);
channel('steam',3.12,2.8,0,1,'none');
channel('sigh',5.1,.42,0,1,'back.out(1.65)');
channel('wipe',5.68,.58);
channel('turn',6.19,2.37,0,24,'power1.inOut');
channel('cupIn',5.99,.62,0,1,'power3.out');
channel('cupOut',8.69,.44,0,1,'power2.in');
channel('bagIn',vertical?8.84:8.91,vertical?.71:.64,0,1,vertical?'sine.in':'power2.in');
tl.to(state,{bagIn:vertical?.977:.943,duration:.18,ease:'power2.out'},9.55)
  .to(state,{bagIn:1,duration:.24,ease:'power2.in'},9.73);
channel('settle',9.47,.87,0,1,'elastic.out(1,0.6)');
for (const [id,start] of [['cup',6.04],['bag',vertical?9.54:8.96]]) {
  channel(id+'A',start,.5,0,1,'power3.out');
  channel(id+'B',start+.13,.52,0,1,'power3.out');
  channel(id+'Accent',start+.65,.32,0,1,'back.out(2)');
  channel(id+'Fade',start+1.65,.39);
}
channel('end',11.66,.64);
channel('pop',12.12,.69,0,1,'back.out(1.52)');
channel('type',12.38,.42);
channel('bye',13.03,.75,0,1,'power3.out');

const paths = [...document.querySelectorAll('#lines path')].map(path=>{
  const length = path.getTotalLength()+1;
  path.setAttribute('stroke-dasharray',length);
  return {path,length};
});
const sum = list => list.reduce((n,p)=>n+p.length,0);
const headLength = sum(paths.slice(0,9));
const total = sum(paths);
function trace() {
  const {pull,push,fill,draw,lift,steam,sigh} = state;
  const scale = lerp(lerp(vertical?2.38:2.55,vertical?1.28:.927,pull),vertical?1.68:1.77,push);
  const fx = lerp(lerp(428,480,pull),vertical?461:517,push);
  const fy = lerp(lerp(170,518,pull),vertical?236:264,push);
  move('portrait', W/2-fx*scale, H/2-fy*scale,scale);
  let ink = draw<.35 ? headLength*draw/.35 : lerp(headLength,total,(draw-.35)/.65);
  for (const {path,length} of paths) {
    path.setAttribute('stroke-dashoffset',length-clamp(ink/length)*length);
    ink -= length;
  }
  // Sweep the colour through the same silhouette, with a white leading edge.
  const h = fill*1410-180;
  attr('brush','d',`M-30 -80H1010V${h-170}Q490 ${h+60} -30 ${h}Z`);
  opacity('lines',1-clamp((fill-.89)/.11));
  attr('lines','stroke',fill>0.01?'url(#ink-wash)':'currentColor');
  attr('ink-wash','y1',h-190);
  attr('ink-wash','y2',h+35);
  opacity('sip-face',clamp((lift-.69)*5));
  // Rotate the rigid grip around the rim and connect its wrist to the elbow.
  const angle = -26*lift;
  const rad = angle*Math.PI/180;
  const px = 610-116*lift, py = 184+10*lift;
  attr('hand','transform',`translate(${px} ${py}) rotate(${angle}) translate(-610 -184)`);
  function wrist(x,y) {
    return [px+(x-610)*Math.cos(rad)-(y-184)*Math.sin(rad),
      py+(x-610)*Math.sin(rad)+(y-184)*Math.cos(rad)];
  }
  const [lx,ly] = wrist(634,297), [rx,ry] = wrist(665,316);
  attr('arm','d',`M${lx} ${ly} Q${581-22*lift} ${375-28*lift} 604 417 Q617 456 646 398 Q${651-29*lift} ${377-18*lift} ${rx} ${ry}Z`);
  document.querySelectorAll('.vapor').forEach((path,i)=>{
    const u = (steam*2.3+i*.39)%1;
    path.setAttribute('transform',`translate(${Math.sin(u*6)*5},${-47*u})`);
    path.setAttribute('opacity',Math.sin(u*Math.PI)*clamp(1.2-lift*1.6)*(vertical?1-clamp((state.time-4.6)*4):1));
  });
  move('ah',vertical?666:803,vertical?92:138,sigh,-10);
}

function wipe(id,u) {
  const y = H+370-(H+780)*u;
  attr(id,'d',`M0 ${y+266} Q${W*.35} ${y-170} ${W} ${y} V${H+410} H0Z`);
}

function showProduct(id) {
  const cup = id==='cup';
  const a = state[id+'A'], b = state[id+'B'];
  const exit = cup ? state.cupOut : 0;
  const lead = vertical && !cup ? -54 : 90;
  move(id+'First',0,lead*(1-a)-(vertical?20:80)*exit);
  move(id+'Last',0,lead*(1-b)-(vertical?20:80)*exit);
  opacity(id+'First',a*(1-exit));
  opacity(id+'Last',b*(1-exit));
  const intro = state[id+'In'];
  const drift = clamp((state.time-(cup?6:9))/3);
  const offset = cup ? 420*(1-intro)+1250*exit : -(vertical?1680:1070)*(1-intro);
  const tilt = cup ? -9*(1-intro)+12*exit : -15+8*state.settle+2*drift;
  move(id+'Item',0,offset, cup?.94+.06*intro+.025*drift:1,tilt);
  opacity(id+'Item',cup ? intro*(1-exit):1);
  const shadow = clamp(intro)*(1-exit);
  attr(id+'Shadow','rx',225*shadow);
  opacity(id+'Shadow',.21*shadow);
  opacity(id+'Rays',1-state[id+'Fade']);
  const burst = state[id+'Accent'];
  attr(id+'Rays','transform',`translate(${vertical?292:312} -265) rotate(6) scale(${burst})`);
  if (cup) {
    const src=cache[Math.round(state.turn)%24].src;
    if(el('cupImage').getAttribute('href')!==src) attr('cupImage','href',src);
  }
}

function paint() {
  const t = state.time;
  visible('portrait',t<6.27);
  if (t<6.27) trace();
  wipe('blueWipe',state.wipe);
  visible('cup',t>=5.99 && t<9.14);
  visible('bag',t>=8.84 && t<12.31);
  if (t>=5.99 && t<9.14) showProduct('cup');
  if (t>=8.84 && t<12.31) showProduct('bag');
  wipe('creamWipe',state.end);
  move('lockup',0,28*(1-state.pop),state.pop,-4*(1-state.pop));
  opacity('stamp',state.type===1?0:1);
  opacity('logo',state.type);
  move('signoff',0,35*(1-state.bye));
  opacity('signoff',state.bye);
}

const cache = [];
async function load() {
  el('brew').querySelector('defs').insertAdjacentHTML('beforeend',
    `<linearGradient id="ink-wash" gradientUnits="userSpaceOnUse" x1="0" x2="0">
      <stop stop-color="white" stop-opacity="0"/><stop offset=".58" stop-color="white"/>
      <stop offset=".7" stop-color="${blue}"/><stop offset="1" stop-color="${blue}"/>
    </linearGradient>`);
  const sources = new Set([...frames,...Array.from(host.querySelectorAll('image'),n=>n.getAttribute('href'))]);
  // Keep decoded frames resident for repeated forward and reverse seeks.
  for(const src of sources) {
    const image = new Image();
    image.src = src;
    cache.push(image);
  }
  await Promise.all([...cache.map(im=>im.decode()), document.fonts.load('800 100px Baloo'), document.fonts.load('60px Marker')]);
  await document.fonts.ready;
  tl.eventCallback('onUpdate',paint);
  function seek(t) {
    poster=false;
    tl.pause().time(Math.min(duration,Math.max(0,t)),true);
    paint();
  }
  let poster;
  seek(2.9);
  poster=true;
  const toggle = () => {
    if (poster || tl.time()>=duration) {poster=false; tl.restart();}
    else if (tl.isActive()) tl.pause();
    else tl.play();
  };
  host.addEventListener('click',toggle);
  window.addEventListener('keydown',e=>{
    if(e.code==='Space'){e.preventDefault();toggle();}
    if(e.key==='ArrowRight'||e.key==='ArrowLeft') seek(tl.time()+(e.key==='ArrowRight'?1:-1)/30);
  });
  window.film = {duration,seek,ready:true};
  host.style.visibility='visible';
}
host.style.visibility='hidden';
load().catch(error=>{window.film.error=String(error);console.error(error);});
