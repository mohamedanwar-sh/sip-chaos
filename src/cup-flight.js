import gsap from 'gsap';

// The cart is already committed. Only the visible number waits for the cup.
export function flyToBag({origin, src, cup, name, art}, badge, previous) {
  const button = badge.closest('button');
  const target = button.getBoundingClientRect();
  const x = target.left + target.width / 2;
  const y = target.top + target.height / 2;
  const flight = document.createElement('div');
  flight.className = 'bc-flight';
  flight.setAttribute('aria-hidden', 'true');
  const image = new Image();
  image.src = src;
  flight.append(image);
  if (name) {
    const label = document.createElement('span');
    label.className = 'bc-name bc-name-' + cup;
    label.textContent = name;
    flight.append(label);
  }
  if (art) {
    const lid = new Image();
    lid.src = art;
    lid.className = 'bc-flight-lid';
    flight.append(lid);
  }
  document.body.append(flight);
  const label = flight.querySelector('.bc-name');
  if (label) {
    const ratio = flight.offsetWidth * .4 / label.offsetWidth;
    if (ratio < 1) label.style.fontSize = parseFloat(getComputedStyle(label).fontSize) * ratio + 'px';
  }

  const current = badge.firstElementChild;
  const old = current.cloneNode();
  old.textContent = previous;
  old.className = 'bag-previous';
  badge.append(old);
  const dots = Array.from({length: 6}, (_, i) => {
    const dot = document.createElement('i');
    dot.className = 'bag-dot';
    dot.setAttribute('aria-hidden', 'true');
    dot.style.background = i % 2 ? 'var(--blue)' : 'var(--cream)';
    document.body.append(dot);
    return dot;
  });

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const land = .75;
  const timeline = gsap.timeline({onComplete: dispose});
  let disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    motion.removeEventListener('change', dispose);
    timeline.kill();
    timeline.clear();
    flight.remove();
    old.remove();
    dots.forEach(dot => dot.remove());
    gsap.set([button, current], {clearProps: 'transform'});
  }
  motion.addEventListener('change', dispose);
  gsap.set(current, {yPercent: 100});
  gsap.set(dots, {x, y, opacity: 0});
  gsap.set(flight, {
    x: origin.left + origin.width / 2, y: origin.top + origin.height / 2,
  });
  // A high arc, then a short accelerating drop into the sticky header.
  timeline
    .to(flight, {x, rotation: 360, duration: land, ease: 'power1.inOut'}, 0)
    .to(flight, {y: y - 6, duration: .62, ease: 'sine.out'}, 0)
    .to(flight, {y, duration: .13, ease: 'power2.in'}, .62)
    .to(flight, {scale: .35, duration: land, ease: 'power1.in'}, 0)
    .call(() => flight.remove(), [], land)
    .to(button, {scaleX: 1.15, scaleY: .85, duration: .08, ease: 'power2.out'}, land)
    .to(button, {scaleX: 1, scaleY: 1, duration: .29, ease: 'elastic.out(1,.45)'}, land + .08)
    .to([old, current], {yPercent: i => i ? 0 : -100, duration: .25, ease: 'power2.out'}, land);
  dots.forEach((dot, i) => {
    const angle = (i + .5) * Math.PI / 3;
    timeline.fromTo(dot, {opacity: 1, x: x + 38 * Math.cos(angle), y: y + 16 * Math.sin(angle)},
      {opacity: 0, x: x + 75 * Math.cos(angle), y: y + 44 * Math.sin(angle),
        scale: .45, duration: .4, ease: 'power1.out', immediateRender: false}, land);
  });
  return dispose;
}
