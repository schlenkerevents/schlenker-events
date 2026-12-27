/* Gestaltungsebene "Plus": Bewegung und Preisrechner. Gehört zu plus.css. */
{
const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
const eins = (s, w = document) => w.querySelector(s);

// 1. Einstieg: Suche wird einmal getippt, dann erscheint das Ergebnis
const start = eins('.start'), bild = eins('.start svg');
const [suche, seite] = bild.querySelectorAll(':scope>g');
const eingabe = eins('text', suche), wort = eingabe.textContent;
if (!ruhig && scrollY < 200) {
  [...suche.children].slice(4).concat([...seite.children].slice(2)).forEach(e => e.classList.add('ein'));
  start.classList.add('wartet');
  eingabe.textContent = '';
  let n = 0;
  const tippen = () => {
    eingabe.textContent = wort.slice(0, ++n);
    if (n < wort.length) setTimeout(tippen, 75);
    else setTimeout(() => start.classList.remove('wartet'), 250);
  };
  setTimeout(tippen, 900);
}

// 2. Beim Scrollen: Sicheln schließen sich im Einstieg, Monde öffnen sich im Ablauf
const m1 = eins('.m1'), m2 = eins('.m2'), liste = eins('#schritte');
const monde = [...liste.querySelectorAll('svg')].map((svg, i, alle) => {
  let k = eins('[clip-path]', svg);
  if (!k) { k = eins('[clip-path]', alle[0]).cloneNode(); svg.append(k); k.setAttribute('cx', -46); }
  return [k, +k.getAttribute('cx')];
});
const grenze = x => Math.min(1, Math.max(0, x));
let dran = false;
function bewegen() {
  dran = false;
  const p = grenze(scrollY / (start.offsetHeight * .9));
  m1.style.transform = `translate(${361 * p}px,${3 * p}px)`;
  m2.style.transform = `translate(${-380 * p}px,${-2 * p}px)`;
  const q = grenze((innerHeight * .95 - liste.getBoundingClientRect().top) / (innerHeight * .55));
  for (const [k, ziel] of monde) k.setAttribute('cx', 50 + (ziel - 50) * q);
}
if (!ruhig) {
  addEventListener('scroll', () => { if (!dran) { dran = true; requestAnimationFrame(bewegen); } }, { passive: true });
  bewegen();
}

// 3. Preisrechner
const kasten = eins('.rechner');
const felder = [...kasten.querySelectorAll('input')], gewaehlt = () => felder.filter(f => f.checked);
const betrag = () => 'ab ' + gewaehlt().reduce((s, f) => s + +f.value, 0).toLocaleString('de-DE') + ' €';
kasten.addEventListener('change', () => { eins('output', kasten).textContent = betrag(); });
eins('a', kasten).addEventListener('click', () => {
  const text = eins('#k-text'), rest = text.value.replace(/^Meine Auswahl:.*\n*/, '');
  text.value = `Meine Auswahl: ${gewaehlt().map(f => f.dataset.name).join(', ')} (${betrag()})\n\n${rest}`;
  eins(`#kontakt input[value="${gewaehlt()[0].dataset.anliegen}"]`).checked = true;
});
}
