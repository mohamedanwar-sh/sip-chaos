import React, {useEffect, useRef, useState} from 'react';

// All parts use the same open rim and liquid surface, including the independent syrup trails.
const glass = 'M79 64L100 228C102 251 218 251 220 228L241 64';
const beans = ['#683621', '#9b5635', '#7a3f26', '#452721', '#573026'];
export const milkFill = ['#fff6df', '#fffdf7', '#edc88f', '#f7d8b4', '#fffef4'];
const shine = 'M0 -11Q1 -1 10 0Q1 1 0 11Q-1 1 -10 0Q-1 -1 0 -11Z';
const syrup = {
  caramel: ['#f29734', 'M92 84Q95 74 131 80T194 79T225 87Q216 94 211 90V124Q206 135 202 124V95Q185 102 182 94V109Q178 119 174 109V94L134 90Q118 87 126 97V135Q120 146 116 135V99Q101 98 92 84Z'],
  vanilla: ['#fff1be', 'M98 78Q119 70 151 82T211 75Q234 76 224 92L218 120Q214 128 211 120V95Q179 103 165 95L163 127Q157 137 154 127V98L145 94V112Q140 120 137 112V90Q131 84 98 78Z'],
  hazelnut: ['#92441e', 'M92 86Q118 98 157 82T221 82Q198 84 197 92L194 137Q189 151 185 137V100L175 100L173 118Q169 125 166 118V100L114 95L111 118Q106 128 102 118Z'],
};

function Ice({x,y,angle}) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <g className="mc-fall" stroke="var(--blue)" strokeWidth="2.4">
      <rect x="-16" y="-16" width="32" height="32" rx="7" fill="#d6edff" fillOpacity=".88"/>
      <path d="M-10 3V-6Q-10 -10 -5 -10H4" stroke="white" strokeWidth="4" fill="none"/>
      <path d="M1 10H7Q10 10 10 6V0" opacity=".6" fill="none"/>
    </g>
  </g>;
}

export function Sparks() {
  return <g stroke="var(--blue)" strokeWidth="3.5" fill="none">
    <path d="M47 92L32 82M56 79L49 63M42 106L26 104M264 168L282 159M260 182L278 184"/>
    <path d={shine} transform="translate(269 71) scale(1.45)" strokeWidth="2.4"/>
    <path d={shine} transform="translate(53 191)" fill="var(--blue)"/>
    <path d={shine} transform="translate(289 92) scale(.55)" fill="var(--blue)"/>
  </g>;
}

export default function CoffeeGlass({drink, milk, extras, scale, label, pouring}) {
  // Let visitors see the first pour even when they scroll here from the hero.
  const svg = useRef(null);
  const [waiting, setWaiting] = useState(pouring);
  useEffect(() => {
    if (!waiting) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= .6) {
        setWaiting(false);
        observer.disconnect();
      }
    }, {threshold:.6});
    observer.observe(svg.current);
    return () => observer.disconnect();
  }, [waiting]);
  const dairy = milkFill[milk];
  const coffee = beans[drink];
  const {shot, cream, cinnamon, chaos, ice} = extras;
  const cold = drink === 3;
  const top = dairy || (cold ? '#975430' : '#d89458');
  return <svg ref={svg} data-wait={waiting || undefined} className="mc-glass" role="img" aria-label={label} viewBox="0 0 320 260" strokeLinecap="round" strokeLinejoin="round">
    <defs><clipPath id="mc-inside"><path d={glass}/></clipPath></defs>
    <Sparks/>
    <g className="mc-scale" style={{transform:`scale(${scale})`}}>
      <g className="mc-bump">
      {!cold && !cream && !ice && <g className="mc-steam" fill="none" stroke="var(--blue)" strokeWidth="3.5" opacity=".7"><path d="M132 40q-10 -12 0 -22t0 -22"/><path d="M160 34q-10 -12 0 -22t0 -22"/><path d="M188 40q-10 -12 0 -22t0 -22"/></g>}
      <ellipse cx="166" cy="237" rx="84" ry="13" fill="var(--blue)" opacity=".14"/>
      <path d={glass} fill="var(--glass,#fffdf8)"/>
      <ellipse cx="160" cy="64" rx="81" ry="16" fill="var(--glass,#fffdf8)" stroke="var(--blue)" strokeWidth="4"/>
      {pouring && <path key={'pour'+drink} className="mc-stream" pathLength="100" d="M161 -8Q157 27 160 83V230" stroke={coffee} strokeWidth="13" fill="none"/>}
      <g clipPath="url(#mc-inside)">
        <g key={drink} className="mc-fill">
          <path d="M75 85H245V251H75Z" fill={coffee}/>
          <path d="M80 90H240V118Q211 143 159 122T80 123Z" fill="#c8783f" opacity=".78"/>
          <path d="M84 195Q127 220 170 205T232 199V251H84Z" fill={drink === 4 ? '#311913' : '#341810'} opacity={drink === 4 ? 1 : .43}/>
          {dairy && <g key={milk} className="mc-milk" transform={drink===2 ? 'translate(0 -24)' : undefined}>
            <path d="M78 76H242V179Q201 162 163 186T84 191Z" fill={dairy}/>
            <path d="M80 113C127 160 195 106 236 139C168 119 169 176 108 147Q139 177 183 154T240 163V80H80Z" fill="#d49153"/>
            <path d="M83 129C137 174 142 126 204 135C138 144 167 186 86 158Z" fill="#b56837"/>
            <path d="M83 134Q122 160 152 143T226 132" fill="none" stroke={dairy} strokeWidth="5"/>
          </g>}
          {shot && <path className="mc-shot" d="M79 182Q117 207 162 184T238 180V210Q198 195 165 214T82 206Z" fill="#331912" stroke="#d38841" strokeWidth="3"/>}
          <ellipse cx="160" cy="81" rx="79" ry="19" fill={top} stroke="#743a1d" strokeWidth="2"/>
          <path d="M105 77C117 64 226 69 207 77C193 86 127 84 135 77Q140 72 173 75" stroke={dairy ? '#b56631' : '#ffda98'} strokeWidth="3" fill="none"/>
          {Object.entries(syrup).map(([id,[color,path]]) => extras[id] &&
            <path key={id} className="mc-drip" d={path} fill={color} stroke={id==='hazelnut'?'#ffc374':'#723812'} strokeWidth="2"/>)}
          <path d="M94 92L100 139M102 154L103 164M215 189L211 222" stroke="white" opacity=".65" strokeWidth="6"/>
          <path d="M228 126H214M226 141H217M224 156H210M222 171H213M220 186H206" stroke="#fff4dd" strokeWidth="3"/>
        </g>
      </g>
      <path d={glass} stroke="var(--blue)" strokeWidth="5" fill="none"/>
      <path d="M79 62C71 64 73 73 79 76C108 98 212 98 241 76C247 73 249 64 241 62C230 85 90 85 79 62Z" fill="var(--cream)" stroke="var(--blue)" strokeWidth="4"/>
      <image href="/brand/sipchaos-brandmark-sticker-cream.svg" x="125" y="137" width="70" height="72" transform="rotate(-9 160 173)"/>
      {cold && <><Ice x={133} y={89} angle={-14}/><Ice x={191} y={80} angle={17}/></>}
      {ice && <><Ice x={cream ? 97 : 111} y={cream ? 85 : 72} angle={22}/><Ice x={cream ? 153 : 161} y={cream ? 99 : 66} angle={-12}/><Ice x={210} y={95} angle={-25}/></>}
      {cream && <g className="mc-whip" fill="#fffdf6" stroke="var(--blue)" strokeWidth="3.6">
        <path d="M105 80Q91 68 118 57Q109 45 141 39Q159 34 152 13Q182 20 181 40Q208 43 201 57Q231 68 213 82Q171 99 105 80Z"/>
        <path d="M118 57Q131 67 166 54M181 40Q182 46 152 49M201 57Q195 71 148 76" fill="none"/>
      </g>}
      <g transform={cream ? 'translate(0 -23)' : undefined}>
        {cinnamon && <g className="mc-fall" fill="#a64315" stroke="#ffdda0" strokeWidth="1">
          {[[114,84],[126,78],[145,80],[149,70],[132,91],[156,90],[179,74],[168,80],[185,86],[201,81],[211,90],[133,69],[157,63],[197,73],[188,95]].map(([x,y])=>
            <circle key={x} cx={x} cy={y} r="3.5"/>)}
        </g>}
        {chaos && <g className="mc-fall" fill="var(--blue)" stroke="#fff1c2" strokeWidth="2">
          {[[104,67],[137,86],[167,62],[185,90],[215,68]].map(([x,y])=>
            <path key={x} d={shine} transform={`translate(${x} ${y})`}/>)}
        </g>}
      </g>
      {dairy && !pouring && <g key={'milk'+milk} fill="none">
        <path className="mc-stream" d="M199 -8Q163 7 165 84" stroke="#c48753" strokeWidth="16"/>
        <path className="mc-stream" d="M199 -8Q163 7 165 84" stroke={dairy} strokeWidth="12"/>
      </g>}
      {shot && <path className="mc-stream" d="M112 -8Q150 13 145 86" stroke="#432117" strokeWidth="10" fill="none"/>}
      <path d="M232 90L216 214" stroke="white" strokeWidth="7" opacity=".35"/>
      </g>
    </g>
  </svg>;
}
