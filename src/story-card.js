// A 1080x1920 story image of the cup you built, drawn on a canvas so it can be shared or saved.
const BLUE = '#2424c8', CREAM = '#f5f1e8';
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

function fitText(ctx, text, font, max, start) {
  let s = start; ctx.font = `${s}px ${font}`;
  while (s > 10 && ctx.measureText(text).width > max) { s -= 2; ctx.font = `${s}px ${font}`; }
  return s;
}

export async function makeStoryCard({who, drink, summary, total, cup, art}) {
  const G = "'Sedgwick Ave Display', cursive";
  await Promise.all([document.fonts?.load(`80px ${G}`), document.fonts?.load('600 34px Inter')]).catch(() => {});
  const [logo, cupImg, brew, lid] = await Promise.all([load('/brand/sipchaos-logo-cream.svg'), load(`/assets/cups/${cup}-00-800.webp`), load('/assets/v2/brew-wave-480.webp'), art ? load(art) : null]);
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920;
  const x = c.getContext('2d');
  x.fillStyle = BLUE; x.fillRect(0, 0, 1080, 1920);
  // shelf lines, like the wall
  x.fillStyle = 'rgba(245,241,232,.08)';
  for (let y = 300; y < 1920; y += 300) x.fillRect(0, y, 1080, 6);

  x.drawImage(logo, 540 - 260, 110, 520, 520 * 720 / 1700);

  // the cup, with the name written across it
  const cw = 720, ch = cw * 1.25, cx = 180, cy = 380;
  x.save(); x.translate(540, cy + ch / 2); x.rotate(-.05); x.translate(-540, -(cy + ch / 2));
  x.drawImage(cupImg, cx, cy, cw, ch);
  const name = who.toUpperCase();
  x.save(); x.translate(cx + cw / 2, cy + ch * .73); x.rotate(-7 * Math.PI / 180);
  fitText(x, name, G, cw * .42, 64);
  x.fillStyle = cup === 'S' ? BLUE : CREAM; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name, 0, 0);
  x.restore(); x.restore();

  if (lid) {
    x.save();
    x.beginPath();
    x.arc(820, 510, 150, 0, Math.PI * 2);
    x.strokeStyle = CREAM;
    x.lineWidth = 14;
    x.stroke();
    x.clip();
    x.drawImage(lid, 670, 360, 300, 300);
    x.restore();
  }

  // what's in it
  x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = CREAM;
  const owner = who === 'you' ? 'YOUR' : /[\u0600-\u06ff]/.test(name) ? name : name + "'S";
  const s1 = fitText(x, owner, G, 580, 84); x.fillText(owner, 80, 1430);
  const dn = drink.replace(/^The /, '').toUpperCase();
  fitText(x, dn, G, 580, 120); x.fillText(dn, 80, 1430 + Math.max(s1, 90) + 20);
  x.font = '500 32px Inter, sans-serif'; x.globalAlpha = .82;
  const words = summary.split(' · '); let line = '', ly = 1630;
  for (const w of words) { const t = line ? line + ', ' + w : w; if (x.measureText(t).width > 560) { x.fillText(line, 80, ly); ly += 40; line = w; } else line = t; }
  if (line) x.fillText(line, 80, ly);
  x.globalAlpha = 1; x.font = '800 44px Inter, sans-serif'; x.fillText(total === 0 ? 'FREE' : `${total} EGP`, 80, ly + 70);

  x.drawImage(brew, 700, 1280, 360, 360 * 700 / 465);
  x.font = `40px ${G}`; x.textAlign = 'center'; x.globalAlpha = .9;
  x.fillText('BUILD YOURS AT SIP CHAOS', 540, 1870);
  return new Promise(ok => c.toBlob(ok, 'image/png'));
}

export async function shareCup(order) {
  const blob = await makeStoryCard(order);
  const file = new File([blob], 'sipchaos-my-cup.png', {type: 'image/png'});
  if (navigator.canShare?.({files: [file]})) {
    try { await navigator.share({files: [file], title: 'My SIP CHAOS cup'}); return 'shared'; } catch (e) { if (e.name === 'AbortError') return 'cancelled'; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'saved';
}
