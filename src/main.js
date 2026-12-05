import '@fontsource/noto-sans-georgian/georgian-400.css';
import '@fontsource/noto-sans-georgian/georgian-700.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createFigure, mix, POSES } from './figure.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduce) document.documentElement.classList.add('no-motion');

/* ---------- data ---------- */
const INK = '#1C1B19';
const DOORS = {
  move:   { name: 'მოძრაობა', en: 'MOVEMENT', bg: '#F16633', fg: INK, tint: '#FFE1D3', pose: 'dog', text: 'კავშირი სხეულთან: ძალა, მოქნილობა, ტკივილთან მუშაობა.', prac: 'იოგა ინდივიდუალური მიდგომით · იოგა დამწყებთათვის · იოგა ხერხემლისთვის · მასაჟი' },
  energy: { name: 'ენერგია', en: 'ENERGY', bg: '#F8C23A', fg: INK, tint: '#FFF0C2', pose: 'salute', text: 'რისგან იცლები და რით ივსები: სუნთქვა, რიტმი, ძილი, აღდგენა.', prac: 'ტაი ჩი · ციგუნი · სიდერსკის მეთოდი · ბგერითი თერაპია' },
  heart:  { name: 'გული და ურთიერთობები', en: 'HEART & RELATIONSHIPS', bg: '#F6A9C3', fg: INK, tint: '#FDE3EC', pose: 'child', text: 'როგორ ხარ ადამიანებთან და როგორ გამოიყურება ეს სხეულში.', prac: '5რიტმი® · სისტემური განლაგება · ცნობიერი თამაშები' },
  voice:  { name: 'თვითგამოხატვა', en: 'SELF-EXPRESSION', bg: '#8FB07A', fg: INK, tint: '#E5EFDC', pose: 'warrior', text: 'საკუთარი ხმა: ხმა, შემოქმედება, საზღვარი.', prac: 'მომღერალთა გუნდი · ჰენდფენის კურსი · კაპოეირა ბავშვებისთვის' },
  aware:  { name: 'ცნობიერება', en: 'AWARENESS', bg: '#3B45A8', fg: '#FFFFFF', tint: '#E3E6FA', pose: 'tree', text: 'საკუთარი ბუნება: ვინ ხარ, როცა არავინ გიყურებს.', prac: 'ნეიროიოგა · კუნდალინი იოგა · Who is In? · MBSR' },
};
const NEEDS = [
  ['back', 'ზურგი მტკივა', ['move'], 'ზურგი პირველი მოვიდა. დანარჩენი მოგვიანებით შემოგყვება.', ['იოგა ხერხემლისთვის', 'იოგა ინდივიდუალური მიდგომით']],
  ['tired', 'ძალა აღარ მაქვს და ვერ ვხვდები, რატომ', ['energy'], 'ჯერ ბატარეა, მერე ფილოსოფია. ვიწყებთ სუნთქვით და რიტმით.', ['ციგუნი', 'ბგერითი თერაპია']],
  ['guest', 'საკუთარ სხეულში სტუმრად ვარ', ['move', 'aware'], 'დროა, სტუმარი მასპინძელი გახდეს. ნელა, უსაფრთხოდ.', ['იოგა დამწყებთათვის', 'ნეიროიოგა']],
  ['watch', 'მინდა საკუთარ თავს დავაკვირდე', ['aware'], 'ყველაზე საინტერესო ექსპედიცია — შიგნით.', ['ნეიროიოგა', 'Who is In?']],
  ['talk', 'თერაპია აღარ მუშაობს — ანალიზისგან ამოსუნთქვა მინდა', ['heart', 'energy'], 'ცოტა ნაკლები ლაპარაკი, ცოტა მეტი მოძრაობა.', ['5რიტმი®', 'სისტემური განლაგება']],
];
const CLASSES = [ // from @lumosyogastudio posts, autumn 2026 season
  ['სამ · ხუთ · შაბ', '09:00', 'სიდერსკის მეთოდი', 'დათო ჩარკვიანი', 'energy'],
  ['სამ · ხუთ', '10:45', 'იოგა დამწყებთათვის', 'ვინაი', 'move'],
  ['სამ · ხუთ', '12:00', 'ნეიროიოგა', 'სოფო ბუაძე', 'aware'],
  ['ორშ', '19:00', 'საბავშვო იოგა (7–11 წ.)', 'სალომე', 'move'],
  ['ორშ · ოთხ · პარ', '19:00', 'იოგა ინდივიდუალური მიდგომით', 'იაკო', 'move'],
  ['ორშ · ხუთ', '19:30', 'ტაი ჩი — 10 ფორმა', 'კურსი 28 დეკემბრამდე', 'energy'],
  ['ოთხ', '17:00', 'კაპოეირა ბავშვებისთვის (5–14 წ.)', 'გიორგი და მარიამი', 'voice'],
  ['ოთხ', '18:30', '5რიტმი®', 'თაკო მეგრელიშვილი', 'heart'],
  ['სამ · ხუთ', '20:00', 'კუნდალინი იოგას ნუმეროლოგია', 'თემო ბესელია · 19 იანვრამდე', 'aware'],
  ['პარ', '19:30', 'მომღერალთა გუნდი', 'თამო ნასიძე', 'voice'],
  ['შაბ', '17:00', 'ბგერითი თერაპია', 'ნელი აგირბა', 'energy'],
];
const EVENTS = [
  ['12', 'დეკ', '10:00–18:00', 'Who is In? — ვინ არის შენში?', 'თემო ბესელია · მედიტაციური სემინარი წყვილებში', 'შემოწირულობა', 'aware'],
  ['13', 'დეკ', '16:00–22:00', 'მედიტაციური მუსიკის საღამო', 'თოკი & სოლო, თაკო მეგრელიშვილი, Modular Friends · ვინილი, თავისუფალი მოძრაობა, ცოცხალი სეტი', '', 'voice'],
  ['26', 'დეკ', '11:00–19:00', 'სისტემური განლაგება + ნაწილების პარტია', 'ვირჯინია სატირის მეთოდით — გაიცანი შენი ნაწილები', '', 'heart'],
  ['21', 'ნოე → 26 დეკ', 'შაბ 17:00–19:00', 'აღმოსავლური სიბრძნის საფუძვლები', 'ნუგზარ ძოძუაშვილი (ნიუ-იორკი) · დაოსური ფილოსოფია, ციგუნი', '', 'energy'],
];
const TEAM = [
  ['თემო ბესელია', 'ხუთი სხეულის იოგა · კუნდალინი · რითრითები', 'ლუმოსშია 2016-დან. პრაქტიკა — 2001-დან, ასწავლის 2007-დან.', 'aware'],
  ['სალომე', 'იოგა ინდივიდუალური მიდგომით · ხერხემალი · ბავშვები', '„სიყვარულის შვილი და თავისუფლებაში მოცეკვავე ადამიანი.“', 'move'],
  ['ვასუ', 'ვინიასა ფლოუ · იოგური გაწელვები', 'ასწავლის 20 წელია; რიშიკეშში 12 წლის ასაკში დაიწყო. ლუმოსშია 2017-დან.', 'move'],
  ['ვინაი', 'იოგა დამწყებთათვის', 'რიშიკეშიდან. 25 წელი სწავლება — ჰატჰა, აიენგარი, ვინიასა.', 'move'],
  ['იური ლომიძე', 'ტაი ჩი · რითრითები', 'ლუმოსის უხუცესი ინსტრუქტორი. 45 წელი დაოსური პრაქტიკა.', 'energy'],
  ['მეგი', 'ციგუნი · ციგუნი 60+', 'ციგუნის გამოცდილი პრაქტიკოსი.', 'energy'],
  ['სოფო ბუაძე', 'ნეიროიოგა', 'RYT500. ანატომიის, პრანაიამასა და მედიტაციის ტრენინგები.', 'aware'],
  ['თაკო მეგრელიშვილი', '5რიტმი®', 'სერტიფიცირებული 5Rhythms მასწავლებელი.', 'heart'],
  ['ნელი აგირბა', 'ბგერითი თერაპია', 'მედიტაციისა და ბგერის პრაქტიკოსი.', 'energy'],
  ['თამო ნასიძე', 'მომღერალთა გუნდი', 'მუსიკოსი და დირიჟორი.', 'voice'],
];
const MOSAIC = [
  ['ზედაზენის ტყე', 'ლუმოსის დაბადების დღე', 'big'],
  ['ნუნისი', 'კუნდალინი რითრითი', ''],
  ['ჩაქვი', '„4 დღე ერთად.“ — ზღვიური რითრითი', ''],
  ['ცემი', 'დაოსური პრაქტიკები ტყეში', 'tall'],
  ['ატენის ხეობა', 'ლაშქრობა ჩანჩქერამდე, ბავშვებთან ერთად', ''],
  ['გოძიაშვილის პარკი', 'სტუდია ხეებს შორის', 'wide'],
  ['eZo ფესტივალი', 'Lumos Garden თბილისის ზღვაზე', ''],
];
const pill = (k) => `<span class="pill" style="background:${DOORS[k].bg};color:${DOORS[k].fg}">${DOORS[k].name}</span>`;

/* ---------- smooth scroll ---------- */
let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
$$('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const target = id.length > 1 && $(id);
    if (!target) return;
    e.preventDefault();
    lenis ? lenis.scrollTo(target, { offset: -70 }) : target.scrollIntoView();
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  })
);

/* ---------- hero figure: breathing loop ---------- */
const hero = createFigure($('#fig-hero'), { sun: '#F8C23A', mat: '#F16633' });
hero.pose('mountain');
if (!reduce) {
  const s = { p: 0 };
  gsap.to(s, { p: 1, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.2, onUpdate: () => hero.play(['mountain', 'salute'], s.p, 0) });
  gsap.to('#fig-hero .fig-sun', { scale: 1.06, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.2 });
  gsap.from('.tag', { scale: 0, opacity: 0, stagger: 0.15, delay: 0.9, duration: 0.6, ease: 'back.out(2)' });
  gsap.to('.tag', { y: -10, duration: 2.2, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.4 });
}

/* ---------- headline mask reveals + fade-ups ---------- */
if (!reduce) {
  $$('[data-lines]').forEach((h) => {
    const inHero = !!h.closest('.hero');
    gsap.from(h.querySelectorAll('.ln > span'), {
      yPercent: 115, duration: 1.05, ease: 'power3.out', stagger: 0.1, delay: inHero ? 0.15 : 0,
      scrollTrigger: inHero ? null : { trigger: h, start: 'top 85%' },
    });
  });
  $$('[data-anim]').forEach((n) => {
    const inHero = !!n.closest('.hero');
    gsap.from(n, {
      y: 34, opacity: 0, duration: 0.9, ease: 'power2.out', delay: inHero ? 0.55 : 0,
      scrollTrigger: inHero ? null : { trigger: n, start: 'top 88%' },
    });
  });
}

/* ---------- flow: scroll drives seven poses ---------- */
const SEQ = ['mountain', 'salute', 'fold', 'dog', 'child', 'warrior', 'tree'];
const flowFig = createFigure($('#fig-flow'), { mat: '#1C1B19', sun: '#FFFFFF' });
const steps = $$('.flow-steps li');
let lastI = -1;
function setFlow(p) {
  const i = flowFig.play(SEQ, p);
  $('#flow-bar').style.transform = `scaleX(${p})`;
  if (i === lastI) return;
  lastI = i;
  steps.forEach((li, k) => li.classList.toggle('on', k === i));
  $('#flow-i').textContent = String(i + 1).padStart(2, '0');
  $('.flow').style.backgroundColor = DOORS[steps[i].dataset.door].tint;
}
setFlow(0);
if (!reduce) {
  ScrollTrigger.create({
    trigger: '.flow', pin: '.flow-pin', start: 'top top', end: () => '+=' + innerHeight * 4.2,
    scrub: 0.6, onUpdate: (st) => setFlow(st.progress),
  });
} else {
  steps.forEach((li) => li.classList.add('on'));
}

/* ---------- doors: horizontal track ---------- */
const track = $('#doors-track');
track.innerHTML = Object.entries(DOORS).map(([k, d], i) => `
  <a class="door" href="#week" data-door="${k}" style="background:${d.bg};color:${d.fg}">
    <small>0${i + 1} · ${d.en}</small>
    <svg data-pose="${d.pose}" aria-hidden="true"></svg>
    <h3>${d.name}</h3>
    <p>${d.text}</p>
    <p class="prac">${d.prac}</p>
  </a>`).join('');
$$('.door').forEach((a) => {
  const d = DOORS[a.dataset.door];
  const f = createFigure($('svg', a), { color: d.fg, mat: d.fg, sun: null });
  f.pose(d.pose);
  a.addEventListener('click', () => setFilter(a.dataset.door));
});
if (!reduce) {
  gsap.matchMedia().add('(min-width: 861px)', () => {
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.doors', pin: '.doors-pin', start: 'top top', end: () => '+=' + dist(), scrub: 0.8, invalidateOnRefresh: true },
    });
  });
}

/* ---------- need chips ---------- */
const needFig = createFigure($('#fig-need'), { sun: '#F8C23A', mat: '#F16633' });
let needPose = POSES.mountain;
needFig.draw(needPose);
function toPose(name) {
  const from = needPose, to = POSES[name], s = { t: 0 };
  needPose = to;
  if (reduce) return needFig.draw(to);
  gsap.to(s, { t: 1, duration: 0.9, ease: 'power2.inOut', onUpdate: () => needFig.draw(mix(from, to, s.t)) });
}
const chips = $('.need-chips');
chips.innerHTML = NEEDS.map(([id, label]) => `<button type="button" data-need="${id}" aria-pressed="false">${label}</button>`).join('');
function pickNeed(id) {
  const n = NEEDS.find((x) => x[0] === id);
  $$('button', chips).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.need === id)));
  $('.need-doors').innerHTML = n[2].map(pill).join('');
  $('.need-wit').textContent = n[3];
  $('.need-try').textContent = 'დაიწყე აქედან: ' + n[4].join(' · ');
  toPose(DOORS[n[2][0]].pose);
  if (!reduce) gsap.from('.need-out > div > *', { y: 14, opacity: 0, stagger: 0.06, duration: 0.45, ease: 'power2.out' });
}
chips.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pickNeed(b.dataset.need); });
pickNeed('back');

/* ---------- schedule + filter ---------- */
const filters = $('.filters');
filters.innerHTML = [['all', 'ყველა']].concat(Object.entries(DOORS).map(([k, d]) => [k, d.name]))
  .map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${k === 'all'}">${l}</button>`).join('');
function setFilter(k) {
  $$('button', filters).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === k)));
  const list = CLASSES.filter((c) => k === 'all' || c[4] === k);
  $('.classes').innerHTML = list.map(([day, time, name, who, door]) => `
    <li><span class="c-time">${time}<small>${day}</small></span><span class="c-name">${name}</span><span class="c-who">${who}</span>${pill(door)}</li>`).join('');
  if (!reduce) gsap.from('.classes li', { y: 18, opacity: 0, stagger: 0.04, duration: 0.4, ease: 'power2.out' });
}
filters.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setFilter(b.dataset.f); });
setFilter('all');

/* ---------- events, team, community ---------- */
$('.ev-list').innerHTML = EVENTS.map(([d, m, t, name, who, price, door]) => `
  <li data-anim><span class="ev-date" style="background:${DOORS[door].bg};color:${DOORS[door].fg}"><b>${d}</b>${m}</span>
  <span class="ev-body"><b>${name}</b><span>${who}</span></span>
  <span class="ev-meta">${t}${price ? `<br>${price}` : ''}</span></li>`).join('');
$('.team-grid').innerHTML = TEAM.map(([name, what, bio, door]) => `
  <article class="t-card" data-anim>
    <div class="t-arch" style="background:${DOORS[door].bg};color:${DOORS[door].fg}"><span>${name[0]}</span><small>ფოტო მალე</small></div>
    <h3>${name}</h3><p class="t-what">${what}</p><p>${bio}</p>
  </article>`).join('');
$('.mosaic').innerHTML = MOSAIC.map(([place, cap, cls], i) => `
  <figure class="m-tile ${cls} m${i % 4}" data-anim><figcaption><b>${place}</b>${cap}</figcaption></figure>`).join('');
if (!reduce) $$('.ev-list [data-anim], .team-grid [data-anim], .mosaic [data-anim]').forEach((n) =>
  gsap.from(n, { y: 34, opacity: 0, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: n, start: 'top 90%' } }));

/* ---------- CTA figure: slow full flow ---------- */
const ctaFig = createFigure($('#fig-cta'), { mat: '#1C1B19', sun: '#FFFBF2' });
ctaFig.pose('tree');
if (!reduce) {
  const s = { p: 0 };
  gsap.to(s, { p: 1, duration: 16, ease: 'none', repeat: -1, onUpdate: () => ctaFig.play(['tree', 'warrior', 'triangle', 'salute', 'mountain', 'tree'], s.p, 0.45) });
}

/* ---------- KA / EN ---------- */
$$('[data-en]').forEach((n) => (n.dataset.ka = n.textContent));
$$('.lang button').forEach((b) =>
  b.addEventListener('click', () => {
    const lang = b.dataset.lang;
    $$('.lang button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    document.documentElement.lang = lang;
    $$('[data-en]').forEach((n) => (n.textContent = lang === 'en' ? n.dataset.en : n.dataset.ka));
    ScrollTrigger.refresh();
  })
);

addEventListener('load', () => ScrollTrigger.refresh());
