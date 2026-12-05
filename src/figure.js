// Lumos yoga figure — an original SVG silhouette driven by joint angles.
// Angle convention: 0° points straight down, 90° right, 180° up, -90° left.
// Each pose = hip position + absolute angle of every body segment
// (ftL / ftR = feet; when left out, a foot points 90° from its shin).
// Every body part is a tapered capsule filled with one colour, so the parts
// merge into a single solid shadow-like silhouette.

const SEG = { torso: 72, neck: 12, head: 25, upper: 36, fore: 34, hand: 10, thigh: 46, shin: 44, foot: 14 };
// radii at the start and end of each part
const R = {
  hips: [17, 12.5], chest: [12.5, 15], neck: [6, 6], head: 13.5, bun: 6.5,
  upper: [6.8, 5.2], fore: [5, 3.8], hand: [3.8, 2.8],
  thigh: [11.5, 7.6], shin: [7.2, 4.6], foot: [4.6, 3.2],
};

export const POSES = {
  mountain: { hx: 150, hy: 180, t: 180, ul: -14, fl: -9, ur: 14, fr: 9, tl: -3, sl: -1, tr: 3, sr: 1 },
  salute:   { hx: 150, hy: 180, t: 180, ul: -156, fl: -168, ur: 156, fr: 168, tl: -3, sl: -1, tr: 3, sr: 1 },
  fold:     { hx: 150, hy: 178, t: 45, ul: -40, fl: -70, ur: -36, fr: -66, tl: 0, sl: 0, tr: 2, sr: 2 },
  dog:      { hx: 175, hy: 190, t: -62, ul: -46, fl: -44, ur: -46, fr: -44, tl: 26.6, sl: 26.6, tr: 26.6, sr: 26.6, ftL: -90, ftR: -90 },
  child:    { hx: 205, hy: 232, t: -73, ul: -84, fl: -90, ur: -84, fr: -90, tl: -49.4, sl: 90, tr: -49.4, sr: 90, ftL: 90, ftR: 90 },
  warrior:  { hx: 150, hy: 210, t: 180, ul: -90, fl: -90, ur: 90, fr: 90, tl: -48, sl: -48, tr: 70, sr: 0, ftL: 90, ftR: 90 },
  triangle: { hx: 150, hy: 201, t: 112, ul: 180, fl: 180, ur: 4, fr: 2, tl: -40, sl: -40, tr: 40, sr: 40, ftL: 90, ftR: 90 },
  tree:     { hx: 150, hy: 180, t: 180, ul: -155, fl: 168, ur: 155, fr: -168, tl: -2, sl: 0, tr: 70, sr: -110 },
};
for (const p of Object.values(POSES)) {
  if (p.ftL === undefined) p.ftL = p.sl + 90;
  if (p.ftR === undefined) p.ftR = p.sr + 90;
}

const ANGLES = ['t', 'ul', 'fl', 'ur', 'fr', 'tl', 'sl', 'tr', 'sr', 'ftL', 'ftR'];
const rad = (d) => (d * Math.PI) / 180;
const step = (p, a, len) => ({ x: p.x + Math.sin(rad(a)) * len, y: p.y + Math.cos(rad(a)) * len });
const lerp = (a, b, t) => a + (b - a) * t;
// shortest way round the circle, so limbs swing the natural way
const lerpAngle = (a, b, t) => a + ((((b - a + 540) % 360) - 180) * t);

export function mix(a, b, t) {
  const o = { hx: lerp(a.hx, b.hx, t), hy: lerp(a.hy, b.hy, t) };
  for (const k of ANGLES) o[k] = lerpAngle(a[k], b[k], t);
  return o;
}

function joints(p) {
  const hip = { x: p.hx, y: p.hy };
  const waist = step(hip, p.t, SEG.torso * 0.48);
  const sh = step(hip, p.t, SEG.torso);
  const neck = step(sh, p.t, SEG.neck);
  const head = step(sh, p.t, SEG.head);
  const bun = step(head, p.t, 13);
  const eL = step(sh, p.ul, SEG.upper), wL = step(eL, p.fl, SEG.fore), hL = step(wL, p.fl, SEG.hand);
  const eR = step(sh, p.ur, SEG.upper), wR = step(eR, p.fr, SEG.fore), hR = step(wR, p.fr, SEG.hand);
  const kL = step(hip, p.tl, SEG.thigh), aL = step(kL, p.sl, SEG.shin), tL = step(aL, p.ftL, SEG.foot);
  const kR = step(hip, p.tr, SEG.thigh), aR = step(kR, p.sr, SEG.shin), tR = step(aR, p.ftR, SEG.foot);
  return { hip, waist, sh, neck, head, bun, eL, wL, hL, eR, wR, hR, kL, aL, tL, kR, aR, tR };
}

// tapered capsule: circle of radius ra at a, radius rb at b, joined by tangent-ish sides
function capsule(a, b, ra, rb) {
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 0.001;
  const nx = -dy / L, ny = dx / L;
  const f = (v) => v.toFixed(1);
  return `M${f(a.x + nx * ra)} ${f(a.y + ny * ra)}L${f(b.x + nx * rb)} ${f(b.y + ny * rb)}`
    + `A${rb} ${rb} 0 0 0 ${f(b.x - nx * rb)} ${f(b.y - ny * rb)}`
    + `L${f(a.x - nx * ra)} ${f(a.y - ny * ra)}A${ra} ${ra} 0 0 0 ${f(a.x + nx * ra)} ${f(a.y + ny * ra)}Z`;
}
const circle = (c, r) => {
  const f = (v) => v.toFixed(1);
  return `M${f(c.x - r)} ${f(c.y)}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
};

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  parent && parent.appendChild(n);
  return n;
};

/**
 * Draws a silhouette into an <svg viewBox="0 0 300 300">.
 * opts: { color, back, mat, sun } — body colour, far-limb colour (defaults to body), mat, sun disc (null to hide)
 */
export function createFigure(svg, opts = {}) {
  const color = opts.color || '#1C1B19';
  const back = opts.back || color;
  svg.setAttribute('viewBox', '0 0 300 300');
  if (!svg.hasAttribute('aria-hidden') && !svg.hasAttribute('role')) svg.setAttribute('aria-hidden', 'true');
  if (opts.sun) el('circle', { cx: 150, cy: 120, r: 96, fill: opts.sun, class: 'fig-sun' }, svg);
  if (opts.mat !== null) el('rect', { x: 40, y: 272, width: 220, height: 7, rx: 3.5, fill: opts.mat || '#F16633' }, svg);
  const farPath = el('path', { fill: back }, svg);
  const nearPath = el('path', { fill: color }, svg);

  function draw(p) {
    const j = joints(p);
    farPath.setAttribute('d', [
      capsule(j.hip, j.kL, ...R.thigh), capsule(j.kL, j.aL, ...R.shin), capsule(j.aL, j.tL, ...R.foot),
      capsule(j.sh, j.eL, ...R.upper), capsule(j.eL, j.wL, ...R.fore), capsule(j.wL, j.hL, ...R.hand),
    ].join(''));
    nearPath.setAttribute('d', [
      capsule(j.hip, j.waist, ...R.hips), capsule(j.waist, j.sh, ...R.chest), capsule(j.sh, j.neck, ...R.neck),
      circle(j.head, R.head), circle(j.bun, R.bun),
      capsule(j.hip, j.kR, ...R.thigh), capsule(j.kR, j.aR, ...R.shin), capsule(j.aR, j.tR, ...R.foot),
      capsule(j.sh, j.eR, ...R.upper), capsule(j.eR, j.wR, ...R.fore), capsule(j.wR, j.hR, ...R.hand),
    ].join(''));
  }

  // seq: array of pose names; progress 0..1 across it, with a short hold on each pose
  function play(seq, progress, hold = 0.35) {
    const n = seq.length - 1;
    const x = Math.min(Math.max(progress, 0), 1) * n;
    const i = Math.min(Math.floor(x), n - 1);
    let f = x - i;
    f = Math.min(Math.max((f - hold / 2) / (1 - hold), 0), 1);
    f = f * f * (3 - 2 * f); // smoothstep
    draw(mix(POSES[seq[i]], POSES[seq[i + 1]], f));
    return Math.round(x);
  }

  return { draw, play, pose: (name) => draw(POSES[name]) };
}
