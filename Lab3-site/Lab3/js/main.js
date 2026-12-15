// Toronto's Moving Shoreline 1818-1910  -  MapLibre GL JS 6.19.0 (module, no build step).
// One strong subject (the year's shoreline, coloured by time) over a quiet pale basemap.
import * as maplibregl from 'https://cdn.jsdelivr.net/npm/maplibre-gl@6.19.0/dist/maplibre-gl.mjs';

// Twelve dated surveys, oldest -> newest. Colour = time (land-ochre -> lake-teal).
const YEARS = [1818,1827,1833,1842,1851,1858,1871,1878,1884,1893,1903,1910];
const COLS  = ['#b5651d','#b56f22','#b27a2a','#ac8531','#a19039','#8f9c45',
               '#77a756','#57b169','#39ba7d','#22c092','#13c3a6','#0bc3b8'];

const map = new maplibregl.Map({
  container: 'map',
  style: './style.json', // Positron recoloured in Maputnik: warm paper ground, slate-blue lake
  center: [-79.376, 43.641],   // central Toronto harbour
  zoom: 12.4,
  attributionControl: { compact: false },
});
map.addControl(new maplibregl.NavigationControl(), 'top-right');
// (the map constructor's attributionControl already adds one — no second control)

// Colour interpolated along the year axis -> ties map colour exactly to the legend ramp.
const yearColor = ['interpolate', ['linear'], ['get', 'year']];
YEARS.forEach((y, i) => { yearColor.push(y, COLS[i]); });

map.on('load', async () => {
  const CREDIT = 'City of Toronto Open Data \u2014 \u201cHeritage Shoreline Evolution\u201d '
    + '(Open Government Licence \u2013 Toronto)';
  const commonAttr = CREDIT + ' \u00b7 Basemap \u00a9 OpenFreeMap (Positron, recoloured)';

  for (const [id, file] of [['shore', './data/shorelines.geojson'],
                            ['ref1818', './data/ref_1818.geojson'],
                            ['ref1910', './data/ref_1910.geojson']]) {
    const gj = await (await fetch(file)).json();
    map.addSource(id, { type: 'geojson', data: gj });
  }

  // Faint grey 1818 shore, held fixed = the reference the lake retreated from.
  map.addLayer({ id: 'ref1818', type: 'line', source: 'ref1818',
    paint: { 'line-color': '#9aa0a6', 'line-width': 1, 'line-opacity': 0.7,
             'line-dasharray': [2, 2] } });

  // Earlier shorelines shown together as quiet context (accumulated behind current).
  map.addLayer({ id: 'accum', type: 'line', source: 'shore',
    filter: ['<=', 'year', 1818],
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': yearColor, 'line-width': 1.1, 'line-opacity': 0.32 } });

  // The subject: this year's shoreline, thick, drop-shaded so it sits above context.
  map.addLayer({ id: 'current', type: 'line', source: 'shore',
    filter: ['==', 'year', 1818],
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: {
      'line-color': yearColor,
      'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 11, 1.6, 14, 3.4, 16, 6],
      'line-opacity': 1,
      'line-translate': [0, 0.6],
      'line-translate-anchor': 'map',
    } });
  map.addLayer({ id: 'current-glow', type: 'line', source: 'shore',
    filter: ['==', 'year', 1818], before_id: 'current',
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': '#ffffff', 'line-width': 6, 'line-opacity': 0.5 } });

  // Per-year stats for the caption (feature count + total length) from meta.json.
  const meta = await (await fetch('./data/meta.json')).json();
  const byYear = Object.fromEntries(meta.epochs.map(e => [e.year, e]));

  // Build the legend colour ramp from the SAME arrays the map uses, so they never drift.
  const ramp = document.getElementById('ramp');
  ramp.style.background = `linear-gradient(90deg, ${COLS.join(',')})`;

  const slider = document.getElementById('slider');
  const bigYear = document.getElementById('bigYear');
  const srcLine = document.getElementById('srcLine');
  const stat = document.getElementById('stat');
  document.getElementById('credits').textContent = 'Data: ' + CREDIT + '. Basemap \u00a9 OpenFreeMap (Positron, recoloured).';

  function show(i) {
    const y = YEARS[i];
    map.setFilter('accum', ['<=', 'year', y]);
    map.setFilter('current', ['==', 'year', y]);
    map.setFilter('current-glow', ['==', 'year', y]);
    const e = byYear[y] || {};
    bigYear.textContent = y;
    bigYear.style.color = COLS[i];
    slider.style.accentColor = COLS[i]; // slider thumb follows the year's colour
    srcLine.innerHTML = `${e.source || ''} <span class="kind">${e.kind || ''}</span>`;
    // Be honest about what each source map actually drew: the pre-1860 surveys map the
    // shore; the Goad fire atlas (1884-1910) maps buildings, so its lines spread inland.
    const fireAtlas = (e.kind || '').indexOf('fire atlas') >= 0;
    const label = fireAtlas ? 'km of map linework' : 'km of shoreline';
    stat.innerHTML = `<b>${e.n || 0}</b> features &nbsp;·&nbsp; <b>${e.len_km || 0}</b> ${label}`
      + (fireAtlas ? '<br><span class="note">Goad fire atlas maps buildings too, so lines spread inland.</span>' : '');
  }
  slider.addEventListener('input', () => show(+slider.value));
  // Deep link: open at a given year, e.g. index.html?year=1910 (also how the last frame is shared).
  const qy = +new URLSearchParams(location.search).get('year');
  const start = YEARS.includes(qy) ? YEARS.indexOf(qy) : 0;
  slider.value = start;
  show(start);
});

window.map = map; // lets the student type `map` in the browser console
