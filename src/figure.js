// Lumos yoga figure — an original SVG pictogram driven by joint angles.
// Angle convention: 0° points straight down, 90° right, 180° up, -90° left.
// Each pose = hip position + absolute angle of every body segment.

const SEG = { torso: 72, head: 25, upper: 36, fore: 34, thigh: 46, shin: 44 };

export const POSES = {
  mountain: { hx: 150, hy: 180, t: 180, ul: -8, fl: -4, ur: 8, fr: 4, tl: -3, sl: -1, tr: 3, sr: 1 },
  salute:   { hx: 150, hy: 180, t: 180, ul: -156, fl: -168, ur: 156, fr: 168, tl: -3, sl: -1, tr: 3, sr: 1 },
  fold:     { hx: 150, hy: 178, t: 24, ul: 66, fl: 72, ur: 66, fr: 72, tl: 0, sl: 0, tr: 2, sr: 2 },
  dog:      { hx: 175, hy: 190, t: -62, ul: -46, fl: -44, ur: -46, fr: -44, tl: 26.6, sl: 26.6, tr: 26.6, sr: 26.6 },
  child:    { hx: 205, hy: 232, t: -73, ul: -84, fl: -90, ur: -84, fr: -90, tl: -49.4, sl: 90, tr: -49.4, sr: 90 },
  warrior:  { hx: 150, hy: 210, t: 180, ul: -90, fl: -90, ur: 90, fr: 90, tl: -48, sl: -48, tr: 70, sr: 0 },
  tree:     { hx: 150, hy: 180, t: 180, ul: -155, fl: 150, ur: 155, fr: -150, tl: -2, sl: 0, tr: 70, sr: -110 },
};

const ANGLES = ['t', 'ul', 'fl', 'ur', 'fr', 'tl', 'sl', 'tr', 'sr'];
const rad = (d) => (d * Math.PI) / 180;
const step = (p, a, len) => ({ x: p.x + Math.sin(rad(a)) * len, y: p.y + Math.cos(rad(a)) * len });
const lerp = (a, b, t) => a + (b - a) * t;
// shortest way round the circle, so limbs swing the natural way
const lerpAngle = (a, b, t) => {
  let d = ((b - a + 540) % 360) - 180;
  return a + d * t;
};

export function mix(a, b, t) {
  const o = { hx: lerp(a.hx, b.hx, t), hy: lerp(a.hy, b.hy, t) };
  for (const k of ANGLES) o[k] = lerpAngle(a[k], b[k], t);
  return o;
}

function joints(p) {
  const hip = { x: p.hx, y: p.hy };
  const sh = step(hip, p.t, SEG.torso);
  const head = step(sh, p.t, SEG.head);
  const eL = step(sh, p.ul, SEG.upper), hL = step(eL, p.fl, SEG.fore);
  const eR = step(sh, p.ur, SEG.upper), hR = step(eR, p.fr, SEG.fore);
  const kL = step(hip, p.tl, SEG.thigh), fL = step(kL, p.sl, SEG.shin);
  const kR = step(hip, p.tr, SEG.thigh), fR = step(kR, p.sr, SEG.shin);
  return { hip, sh, head, eL, hL, eR, hR, kL, fL, kR, fR };
}

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  parent && parent.appendChild(n);
  return n;
};

/**
 * Draws a figure into an <svg viewBox="0 0 300 300">.
 * opts: { color, back, mat, sun } — colours for body, far limbs, mat, sun disc (null to hide)
 */
export function createFigure(svg, opts = {}) {
  const color = opts.color || '#1C1B19';
  const back = opts.back || color;
  svg.setAttribute('viewBox', '0 0 300 300');
  if (!svg.hasAttribute('aria-hidden') && !svg.hasAttribute('role')) svg.setAttribute('aria-hidden', 'true');
  if (opts.sun) el('circle', { cx: 150, cy: 120, r: 96, fill: opts.sun, class: 'fig-sun' }, svg);
  if (opts.mat !== null) el('rect', { x: 40, y: 270, width: 220, height: 7, rx: 3.5, fill: opts.mat || '#F16633' }, svg);
  const g = el('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
  const line = (w, c) => el('polyline', { stroke: c, 'stroke-width': w }, g);
  const legL = line(13, back), armL = line(12, back);
  const torso = line(21, color);
  const legR = line(13, color), armR = line(12, color);
  const head = el('circle', { r: 15, fill: color }, g);
  const pts = (...ps) => ps.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  function draw(p) {
    const j = joints(p);
    legL.setAttribute('points', pts(j.hip, j.kL, j.fL));
    legR.setAttribute('points', pts(j.hip, j.kR, j.fR));
    armL.setAttribute('points', pts(j.sh, j.eL, j.hL));
    armR.setAttribute('points', pts(j.sh, j.eR, j.hR));
    torso.setAttribute('points', pts(j.hip, j.sh));
    head.setAttribute('cx', j.head.x.toFixed(1));
    head.setAttribute('cy', j.head.y.toFixed(1));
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
