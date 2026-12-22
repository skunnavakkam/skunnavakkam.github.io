import { end, half, height, reflect } from './cantor-print.js';

// On narrow screens, the two lenses show the ink under a fingertip
// and the corresponding detail across the player's own line of glass.
// They have no access to the negative or the location of any retouch.
export function lenses(source, glass) {
  const holder = document.getElementById('printLenses');
  const views = [...holder.querySelectorAll('canvas')].map((c) => c.getContext('2d', { alpha: false }));
  const radius = views[0].canvas.width * 0.5;
  const zoom = radius / 129;
  function detail(ctx, x, y, mirror) {
    ctx.resetTransform();
    ctx.fillStyle = '#1b1716';
    ctx.fillRect(0, 0, radius * 2, radius * 2);
    ctx.translate(radius, radius);
    ctx.scale(zoom, zoom);
    if (mirror) {
      const angle = Math.atan2(glass.bottom - glass.top, height);
      ctx.rotate(-2 * angle);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(source, -half - x, -end - y);
    for (const [a, b] of glass.marks) {
      ctx.beginPath();
      ctx.ellipse(a - x, b - y, 49, 45, -0.2, 0, Math.PI * 2);
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#ffebad';
      ctx.stroke();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#b12d1f';
      ctx.stroke();
    }
    ctx.resetTransform();
    ctx.translate(radius, radius);
    const light = ctx.createRadialGradient(-19, -47, 40, 0, 0, radius);
    light.addColorStop(0, '#ffe5c300');
    light.addColorStop(0.7, '#fbe4b202');
    light.addColorStop(0.94, '#12050362');
    light.addColorStop(1, '#000c');
    ctx.fillStyle = light;
    ctx.fillRect(-radius, -radius, 2 * radius, 2 * radius);
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.moveTo(0, 28);
      ctx.lineTo(0, 48);
    }
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#170900b0';
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#fff0be';
    ctx.stroke();
  }
  function show(x, y) {
    if (holder.hidden) return;
    const [tx, ty] = reflect(x, y, glass);
    const left = x <= tx;
    detail(views[left ? 0 : 1], x, y, false);
    detail(views[left ? 1 : 0], tx, ty, true);
  }
  function layout(spare, x, y) {
    const size = Math.min(278, innerWidth * 0.39, spare - 36);
    holder.hidden = size < 96;
    if (holder.hidden) return 0;
    holder.style.setProperty('--lens', size + 'px');
    const inset = Math.max(0, (spare - size - 44) / 3);
    holder.style.top = 8 + (spare - inset) * 0.5 + 'px';
    show(x, y);
    return spare * 0.5 - inset;
  }
  return { layout, show };
}
