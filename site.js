const root = document.documentElement;
const theme = document.querySelector('#theme');
const prefersDark = matchMedia('(prefers-color-scheme: dark)');
function setTheme(dark) {
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed', String(dark));
}
setTheme(root.dataset.theme ? root.dataset.theme === 'dark' : prefersDark.matches);
theme.onclick = () => {
  setTheme(root.dataset.theme !== 'dark');
  try { localStorage.theme = root.dataset.theme } catch {}
};
prefersDark.onchange = e => {
  try { if (!localStorage.theme) setTheme(e.matches) } catch { setTheme(e.matches) }
};

const filters = document.querySelector('#filters');
const extraPaper = document.querySelector('#apec');
function filterPapers(view) {
  extraPaper.hidden = view !== 'all';
  for (const button of filters.children) button.setAttribute('aria-pressed', String(button.dataset.view === view));
}
filters.hidden = false;
filters.onclick = e => {
  if (e.target.dataset.view) filterPapers(e.target.dataset.view);
};
filterPapers(location.hash === '#apec' ? 'all' : 'selected');

const links = [...document.querySelectorAll('nav a')];
const sections = links.map(a => document.querySelector(a.hash));
const progress = document.querySelector('#progress');
const nav = document.querySelector('nav');
let previous;
function track() {
  const extent = root.scrollHeight - innerHeight;
  const fraction = extent > 0 ? Math.min(1, Math.max(0,scrollY/extent)) : 0;
  progress.style.transform = 'scaleX(' + fraction + ')';
  const top = document.querySelector('header').offsetHeight + 35;
  const current = sections.findLastIndex(s => s.getBoundingClientRect().top <= top);
  let link = links[Math.max(0,current)];
  if (fraction > .999) {
    const chosen = links.find(a => a.hash === location.hash);
    link = chosen && document.querySelector(chosen.hash).getBoundingClientRect().top >= top - 25 ? chosen : links.at(-1);
  }
  if (link === previous) return;
  previous?.removeAttribute('aria-current');
  link.setAttribute('aria-current','location');
  previous = link;
  const dx = link.getBoundingClientRect().left - nav.getBoundingClientRect().left;
  if (dx<0 || dx+link.offsetWidth>nav.clientWidth-18) nav.scrollLeft += dx + (link.offsetWidth-nav.clientWidth)/2;
}
links.forEach(a=>a.removeAttribute('aria-current'));
for (const type of ['scroll','resize','hashchange','load']) addEventListener(type,track,{passive:true});
new ResizeObserver(track).observe(document.body);
track();

const aside = document.querySelector('aside');
const toggle = aside.querySelector('button');
const mapPanel = document.querySelector('#map');
aside.hidden = false;
toggle.onclick = () => {
  mapPanel.hidden = !mapPanel.hidden;
  toggle.setAttribute('aria-expanded',String(!mapPanel.hidden));
  if (!mapPanel.hidden && !document.querySelector('#globe-script')) {
    const script = document.createElement('script');
    script.src = 'globe.js';
    script.id = 'globe-script';
    document.body.append(script);
  }
};
