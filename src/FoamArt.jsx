import React, {useRef} from 'react';

const size = 600;
function foam(ctx) {
  ctx.clearRect(0, 0, size, size);
  const gradient = ctx.createRadialGradient(300, 300, 45, 300, 300, 278);
  gradient.addColorStop(0, '#f0dcc0');
  gradient.addColorStop(.68, '#f0dcc0');
  gradient.addColorStop(1, '#b9824f');
  for (const [radius, color] of [[300, '#2424c8'], [286, '#3d2215'], [276, gradient]]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(300, 300, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function draw(ctx, path) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(300, 300, 275, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = '#6e4024';
  ctx.lineWidth = 12;
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.stroke(path);
  ctx.restore();
}

export default function FoamArt({art, onSave, disabled}) {
  const dialog = useRef(null), canvas = useRef(null), point = useRef(null);
  const dirty = useRef(false);
  const context = () => canvas.current.getContext('2d');
  const clear = () => {
    foam(context());
    dirty.current = false;
    point.current = null;
  };
  const open = async () => {
    if (dialog.current.open) return;
    clear();
    if (art) {
      const image = new Image();
      image.src = art;
      try {
        await image.decode();
        if (!dialog.current || dialog.current.open) return;
        context().drawImage(image, 0, 0, size, size);
        dirty.current = true;
      } catch { /* A damaged local thumbnail can be replaced with fresh art. */ }
    }
    dialog.current?.showModal();
  };
  const trace = e => {
    const c = e.currentTarget;
    if (!c.hasPointerCapture(e.pointerId)) return;
    const box = c.getBoundingClientRect();
    const x = (e.clientX - box.left) * size / box.width;
    const y = (e.clientY - box.top) * size / box.height;
    const path = new Path2D();
    path.moveTo(point.current?.x ?? x, point.current?.y ?? y);
    path.lineTo(x, y);
    draw(context(), path);
    point.current = {x, y};
    if (Math.hypot(x - 300, y - 300) < 280) dirty.current = true;
  };
  const heart = () => {
    clear();
    draw(context(), new Path2D('M300 460 C250 410 112 335 120 230 C128 125 246 118 300 210 C354 118 472 125 480 230 C488 335 350 410 300 460 Z'));
    dirty.current = true;
  };
  const done = () => {
    const small = document.createElement('canvas');
    small.width = small.height = 256;
    const ctx = small.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(canvas.current, 0, 0, 256, 256);
    dialog.current.close();
    onSave(dirty.current ? small.toDataURL('image/png') : null);
  };

  return <fieldset className="bc-step">
    <legend><span>7</span>Draw on the foam (optional)</legend>
    <button type="button" className="bc-outline" disabled={disabled} onClick={open} aria-haspopup="dialog">Open the lid</button>
    <dialog ref={dialog} className="bc-foam" aria-labelledby="foam-title">
      <h3 id="foam-title">Draw on the foam</h3>
      <button type="button" className="bc-close" aria-label="Cancel drawing" onClick={() => dialog.current.close()}>×</button>
      <canvas width={size} height={size} ref={canvas} aria-label="Draw with a finger or pointer, or use Heart for a preset"
        onPointerDown={e => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          point.current = null;
          trace(e);
        }}
        onPointerMove={trace} onLostPointerCapture={() => { point.current = null; }} />
      <div className="bc-tools">
        <button type="button" onClick={heart}>Heart</button>
        <button type="button" onClick={clear}>Clear</button>
        <button type="button" onClick={done}>Done</button>
      </div>
    </dialog>
  </fieldset>;
}
