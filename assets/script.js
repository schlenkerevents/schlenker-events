{
const $ = id => document.getElementById(id);

// Vorschau: Betrieb, Beispielname, Angebot, Knopf, Zeitfeld, Zeiten
const beispiele = [
  ['Kneipe', 'Zum Muster', ['Dart', 'Kicker', 'Bier vom Fass'], 'Tisch reservieren', 'Öffnungszeiten', 'Di bis So, 17 bis 1 Uhr'],
  ['Café', 'Café Muster', ['Frühstück', 'Kuchen', 'Kaffee'], 'Tisch reservieren', 'Öffnungszeiten', 'Mi bis So, 9 bis 18 Uhr'],
  ['Restaurant', 'Gasthaus Muster', ['Regionale Küche', 'Mittagstisch', 'Biergarten'], 'Tisch reservieren', 'Öffnungszeiten', 'Mi bis Mo, 11 bis 22 Uhr'],
  ['Festival', 'Musterklang', ['Livemusik', 'Camping', 'Foodtrucks'], 'Tickets holen', 'Termin', '9. und 10. Juli'],
  ['Eventlocation', 'Musterhalle', ['Hochzeiten', 'Firmenfeiern', 'Konzerte'], 'Termin anfragen', 'Besichtigung', 'Nach Absprache']
];
const sonst = ['', '', ['Angebot', 'Preise', 'Termine'], 'Jetzt anrufen', 'Öffnungszeiten', 'Mo bis Fr, 9 bis 17 Uhr'];
const felder = ['gewerbe', 'ort', 'name'].map($);
const adresse = s => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'ihr-betrieb';

function zeichnen() {
  const [g, o, n] = felder.map((f, i) => f.value.trim() || ['Ihr Betrieb', 'Ihrem Ort', 'Ihr Name'][i]);
  const [, , l, knopf, zeit, wann] = beispiele.find(b => b[0].toLowerCase() === g.toLowerCase()) || sonst;
  const satz = `${l[0]}, ${l[1]} und ${l[2]}.`;
  const url = `www.${adresse(n)}.de`;
  const texte = {
    't-url': url, 'f-url': url, 't-titel': `${g} in ${o} | ${n}`, 'f-titel': `${g} in ${o}`, 'f-name': n,
    't-text': `${satz} ${zeit}, Anfahrt und Kontakt von ${n} in ${o}.`,
    'f-text': satz, 'f-knopf': knopf, 'f-zeit': zeit, 'f-wann': wann, 'f-leist': l.join(', '), 'f-ort': `Musterstraße 1, ${felder[1].value.trim() || 'Ihr Ort'}`
  };
  for (const id in texte) $(id).textContent = texte[id];
  for (const b of $('wahl').children) b.setAttribute('aria-pressed', b.textContent === g);
}
for (const [g, n] of beispiele) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = g;
  b.addEventListener('click', () => { felder[0].value = g; felder[2].value = n; zeichnen(); });
  $('wahl').append(b);
}
$('probe').addEventListener('input', zeichnen);
$('probe').addEventListener('submit', e => e.preventDefault());
zeichnen();

// Knöpfe auf der Seite wählen das Anliegen im Formular vor
document.querySelectorAll('[data-anliegen]').forEach(a => a.addEventListener('click', () => {
  document.querySelector(`input[name=anliegen][value="${a.dataset.anliegen}"]`).checked = true;
}));

// Nach oben: erscheint, sobald der Anfang der Seite weggescrollt ist
const hoch = $('hoch');
const zeigeHoch = () => hoch.classList.toggle('da', scrollY > 600);
addEventListener('scroll', zeigeHoch, { passive: true });
hoch.addEventListener('click', e => {
  e.preventDefault();
  scrollTo({ top: 0 });
  document.querySelector('.kopf a').focus({ preventScroll: true });
});
zeigeHoch();

// Logo und "Start" führen nach oben, ohne die Seite neu zu laden
const menue = document.querySelector('.menue'), nav = $('menue');
const menueSchalten = auf => { menue.setAttribute('aria-expanded', auf); nav.classList.toggle('offen', auf); };
document.querySelectorAll('.kopf a[aria-label], .fuss a[aria-label], .kopf .mobil').forEach(a => a.addEventListener('click', e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  menueSchalten(false);
  if (location.hash) history.replaceState(null, '', location.pathname);
  scrollTo({ top: 0 });
}));

// Menü auf dem Handy
menue.addEventListener('click', () => menueSchalten(menue.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', e => { if (e.target.closest('a')) menueSchalten(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('offen')) { menueSchalten(false); menue.focus(); } });
document.addEventListener('click', e => { if (!e.target.closest('.kopf')) menueSchalten(false); });

// Im Menü markieren, wo man gerade ist
const ziele = [...nav.querySelectorAll('a:not(.mobil)')].map(a => [a, document.querySelector(a.getAttribute('href'))]);
function markieren() {
  let jetzt = null;
  for (const [a, z] of ziele) if (z.getBoundingClientRect().top < innerHeight * .4) jetzt = a;
  if ($('anfrage').getBoundingClientRect().top < innerHeight * .4) jetzt = null;
  for (const [a] of ziele) a === jetzt ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
}
addEventListener('scroll', markieren, { passive: true });
markieren();

// Anfrage senden
const form = $('kontakt');
form.noValidate = true;
const pflicht = [
  ['k-name', w => w ? '' : 'Bitte tragen Sie Ihren Namen ein.'],
  ['k-mail', w => !w ? 'Bitte tragen Sie Ihre E-Mail-Adresse ein.' : /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(w) ? '' : 'Diese Adresse ist unvollständig. Beispiel: name@betrieb.de'],
  ['k-text', w => w ? '' : 'Bitte schreiben Sie kurz, was Sie betreiben.']
];
function pruefen([id, regel]) {
  const f = $(id), fehler = regel(f.value.trim());
  $('f-' + id).textContent = fehler;
  fehler ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid');
  return !fehler;
}
// Ein gemeldeter Fehler verschwindet, sobald die Eingabe stimmt
for (const p of pflicht) $(p[0]).addEventListener('input', () => { if ($(p[0]).hasAttribute('aria-invalid')) pruefen(p); });
form.addEventListener('submit', async e => {
  e.preventDefault();
  const falsch = pflicht.filter(p => !pruefen(p));
  if (falsch.length) { $('meldung').textContent = ''; $(falsch[0][0]).focus(); return; }
  const knopf = form.querySelector('button'), m = $('meldung');
  if (document.documentElement.dataset.vorschau) {
    m.textContent = 'Das ist die Vorschau. Hier wird nichts versendet. Auf Ihrem Webspace geht die Anfrage per E-Mail ein.';
    return;
  }
  $('dauer').value = Math.round(performance.now() / 1000);
  knopf.disabled = true;
  m.textContent = 'Anfrage wird gesendet.';
  try {
    const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    const d = await r.json();
    if (r.status === 422 || r.status === 429) { m.textContent = d.fehler; knopf.disabled = false; return; }
    if (!r.ok || !d.ok) throw new Error();
    form.reset();
    m.textContent = 'Anfrage gesendet. Ich antworte innerhalb einer Woche, wenn möglich früher.';
  } catch (f) {
    m.textContent = 'Die Anfrage wurde nicht gesendet. Bitte rufen Sie an: 07173 9710751.';
  }
  knopf.disabled = false;
});
}
