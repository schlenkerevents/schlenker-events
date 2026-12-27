/* Ebene "Aha", gehört zu aha.css */
{
const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
const eins = (s, w = document) => w.querySelector(s);
const grenze = x => Math.min(1, Math.max(0, x));
const krug = (glas, schaum, dunkel) => `<path d="M128 74h22a26 26 0 0 1 26 26v36a26 26 0 0 1-26 26h-22" fill="none" stroke="${schaum}" stroke-width="13"/><path d="M34 52h96v148H34z" fill="${glas}"/><path d="M24 60a24 24 0 0 1 18-42 36 36 0 0 1 62-8 28 28 0 0 1 36 48z" fill="${schaum}"/><path d="M60 88v90M82 88v90M104 88v90" stroke="${dunkel}" stroke-width="7" stroke-linecap="round" opacity=".45"/>`;

// 1. Mondaufgang: der schwarze Abschnitt beginnt als Kreis und füllt dann die Seite
const start = eins('.start'), warum = eins('.warum'), kopf = eins('.kopf');
let dran = false;
function mond() {
  dran = false;
  start.style.setProperty('--halt', Math.min(kopf.offsetHeight, innerHeight - start.offsetHeight) + 'px');
  const p = grenze((innerHeight - warum.getBoundingClientRect().top) / (innerHeight * .62));
  warum.classList.toggle('mond', p < 1);
  warum.style.setProperty('--r', innerWidth * (.16 + 2.6 * p ** 2.6) + 'px');
}
if (!ruhig) {
  const los = () => { if (!dran) { dran = true; requestAnimationFrame(mond); } };
  addEventListener('scroll', los, { passive: true });
  addEventListener('resize', los);
  mond();
}

// 2. Vorher und nachher
const teil = document.createElement('section');
teil.className = 'band';
teil.id = 'vergleich';
teil.innerHTML = `<div class="innen"><div class="va-kopf"><h2>Dieselbe Kneipe, zwei Websites</h2><p>Ziehen Sie den Regler. Beide Seiten sagen fast dasselbe, aber nur auf einer findet man es sofort.</p></div>
<div class="va">
<div class="neu" aria-hidden="true"><header><span>Zum Muster</span><span>Karte &nbsp; Dart &nbsp; Anfahrt</span></header>
<main><span><b>Heute ab 17 Uhr offen.</b><i>Tisch reservieren</i></span><svg viewBox="0 -16 184 218">${krug('#f2a900', '#fff', '#1a171b')}</svg></main>
<footer><span><strong>Di bis So</strong>17 bis 1 Uhr</span><span><strong>Dart und Kicker</strong>2 Automaten, 1 Tisch</span><span><strong>Musterstraße 1</strong>Parkplätze am Haus</span></footer></div>
<div class="alt" aria-hidden="true"><b>*** Herzlich Willkommen ***</b>auf der Homepage der Gaststätte „Zum Muster“!!!
<div class="altnav"><span>Startseite</span><span>Über uns</span><span>Galerie</span><span>Gästebuch</span><span>Links</span></div>
Wir freuen uns sehr, dass Sie den Weg auf unsere Internetseite gefunden haben. Unser Haus bietet Ihnen gemütliche Räumlichkeiten, <em>gepflegte Getränke</em> sowie Dart und Kicker. Unsere Öffnungszeiten entnehmen Sie bitte der <u>Unterseite „Über uns“</u>.
<div class="bild">Bild wird geladen …</div>Diese Seite ist optimiert für 1024 x 768.<br><u>Zum Impressum hier klicken</u></div>
<div class="griff"></div><div class="marke">Vorher</div><div class="marke r">Nachher</div>
<input type="range" min="0" max="100" value="50" aria-label="Vergleich zwischen alter und neuer Website"></div>
<p class="klein">Erfundenes Beispiel.</p></div>`;
eins('.ablauf').after(teil);
const va = eins('.va'), regler = eins('input', va);
const marken = va.querySelectorAll('.marke');
const setzen = x => {
  va.style.setProperty('--x', x + '%');
  marken[0].style.opacity = x < 18 ? 0 : 1;
  marken[1].style.opacity = x > 82 ? 0 : 1;
};
regler.addEventListener('input', () => { va.classList.remove('sanft'); va.getAnimations().forEach(a => a.cancel()); va.dataset.benutzt = 1; setzen(regler.value); });
if (!ruhig) {
  const blick = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    blick.disconnect();
    va.classList.add('sanft');
    [[88, 200], [22, 1300], [50, 2500]].forEach(([x, t]) => setTimeout(() => { if (!va.dataset.benutzt) { setzen(x); regler.value = x; } }, t));
  }, { threshold: .5 });
  blick.observe(va);
}

// 3. Vorschau: Farben, Schrift und Zeichnung passend zum Betrieb
const stile = {
  Kneipe: { a: '#0f3d2e', t: '#fff', b: '#f2a900', bt: '#1a171b', bild: ['0 -16 184 218', krug('#f2a900', '#fff', '#1a171b')] },
  Café: { a: '#f7b8c4', t: '#4a1525', b: '#4a1525', s: '110%', g: .72, rund: '14px', bild: ['0 0 220 190', '<path d="M150 82h24a26 26 0 0 1 0 60h-28" fill="none" stroke="#fff" stroke-width="13"/><path d="M24 66h132v52a48 48 0 0 1-48 48H72a48 48 0 0 1-48-48z" fill="#fff"/><path d="M24 66h132v14H24z" fill="#4a1525"/><path d="M6 174h170v12H6z" fill="#4a1525"/><path d="M66 48c-14-18 14-24 0-44M104 48c-14-18 14-24 0-44" fill="none" stroke="#4a1525" stroke-width="7" stroke-linecap="round"/>'] },
  Restaurant: { a: '#7a1f2b', t: '#fff', b: '#fff', bt: '#7a1f2b', s: '85%', g: .84, rund: '0', bild: ['0 0 230 230', '<circle cx="115" cy="115" r="82" fill="#fff"/><circle cx="115" cy="115" r="56" fill="none" stroke="#7a1f2b" stroke-width="4"/><path d="M76 122c10-44 68-44 78 0z" fill="#e8a33d"/><path d="M70 126h90" stroke="#3f7d3a" stroke-width="9" stroke-linecap="round"/><path d="M14 30v44a12 12 0 0 0 12 12v116M14 30v40M26 30v40M38 30v44a12 12 0 0 1-12 12M212 202V30c-20 14-22 62-6 82h6" fill="none" stroke="#e8a33d" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'] },
  Festival: { a: '#3b1470', t: '#fff', b: '#ff5d73', bt: '#1a171b', s: '125%', g: .62, rund: '6px', bild: ['0 0 240 210', '<circle cx="120" cy="96" r="84" fill="#ff5d73"/><circle cx="120" cy="96" r="58" fill="#ffb347"/><path d="M0 210V120L62 64l58 50 58-50 62 56v90z" fill="#1d0a3a"/><path d="M62 64v-30l24 9-24 9M178 64v-30l24 9-24 9" fill="#fff" stroke="#fff" stroke-width="4"/><path d="M96 210v-44a24 24 0 0 1 48 0v44z" fill="#ffb347"/>'] },
  Eventlocation: { a: '#1a171b', t: '#fff', b: '#3aaadc', bt: '#1a171b', bild: ['0 0 200 230', '<path d="M100 0v44" stroke="#fff" stroke-width="5"/><circle cx="100" cy="124" r="80" fill="#3aaadc"/><g fill="none" stroke="#1a171b" stroke-width="5"><path d="M20 124h160M34 82h132M34 166h132M100 44v160"/><ellipse cx="100" cy="124" rx="42" ry="80"/></g><path d="M66 90h22v26H66z" fill="#fff"/><path d="M112 132h24v26h-24z" fill="#dcf1fa"/>'] }
};
const fenster = eins('.fenster'), held = eins('.fheld'), gewerbe = eins('#gewerbe');
const bild = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
bild.setAttribute('aria-hidden', 'true');
held.append(bild);
let aktuell;
function einkleiden() {
  const name = Object.keys(stile).find(k => k.toLowerCase() === gewerbe.value.trim().toLowerCase()) || '';
  if (name === aktuell) return;
  aktuell = name;
  const s = stile[name] || {};
  for (const k of ['a', 't', 'b', 'bt', 's', 'g', 'rund']) s[k] === undefined ? fenster.style.removeProperty('--' + k) : fenster.style.setProperty('--' + k, s[k]);
  bild.innerHTML = s.bild ? s.bild[1] : '<circle cx="100" cy="100" r="96" fill="#1a171b"/><circle cx="60" cy="90" r="96" fill="#3aaadc"/>';
  bild.setAttribute('viewBox', s.bild ? s.bild[0] : '0 0 200 200');
}
einkleiden();
eins('#probe').addEventListener('input', einkleiden);
// Klick auf ein Beispiel: die neue Seite geht als Kreis auf
eins('#wahl').addEventListener('click', e => {
  const knopf = e.target.closest('button');
  if (!knopf || e.detail === -1) return;
  if (!document.startViewTransition || ruhig) return void setTimeout(einkleiden);
  e.stopPropagation();
  document.startViewTransition(() => { knopf.dispatchEvent(new CustomEvent('click', { detail: -1 })); einkleiden(); });
}, true);

// 4. Das Schild im Einstieg kennt die Uhrzeit
const [zeile1, zeile2] = [...document.querySelectorAll('.start svg text')].slice(2, 4), jetzt = new Date(), h = jetzt.getHours();
zeile1.textContent = h >= 17 || h < 1 ? 'Jetzt offen' : 'Ab 17 Uhr offen';
zeile1.setAttribute('font-size', h >= 17 || h < 1 ? 39 : 34);
zeile2.textContent = `Es ist ${h}:${String(jetzt.getMinutes()).padStart(2, '0')} Uhr`;
}
