# Toronto's Moving Shoreline, 1818–1910

An interactive MapLibre map: twelve dated surveys of Toronto's harbour stacked on a time
slider, so you watch the city's edge get built out into the lake — *as each source map
actually drew it*, nothing derived or invented.

![Four years of the map, 1818 / 1858 / 1871 / 1910](figures/all-years.png)

## Open the map

**→ Working map:** _replace this line with your GitHub Pages URL_, e.g.
`https://<yourname>.github.io/<repo>/Lab3/index.html`.

Preview it here before you push:
`https://camas.geog.ubc.ca/local-llm/u/2026-472-01/site/Lab3/index.html`

**Drag the slider.** The coloured line is the city's edge in that year; a faint grey 1818
line stays fixed so the widening gap *is* the moving shoreline. The line's colour runs on a
single land-ochre → lake-teal ramp tied to the legend, so colour always means "when".

## The contribution — what you learn that you wouldn't expect

The obvious story ("the shoreline moved south") is real, but the map keeps surfacing
**two surprises that changed what the map is allowed to claim**, and both are now built into
it honestly:

1. **The basemap tells half the story.** OpenFreeMap's water body is *today's* shoreline.
   Every historical line sits north of it, so the pale gap between a survey and the modern
   water is exactly the land that has since been filled. You don't need a "reclamation"
   layer — the two shorelines in view are the measurement.

2. **The data are two different *kinds* of map, and the slider makes that visible.**
   1818–1858 (Phillpotts → Boulton) are **shoreline surveys**: sparse strokes on the water's
   edge. 1884–1910 (Goad) are a **fire insurance atlas**: it maps *buildings*, so its teal
   linework spreads inland. A naive "km of shoreline per year" chart would quietly lie about
   the Goad years. So the caption changes wording by year-type — see 1910, which admits it
   counts "km of map linework", not shoreline.

![1910 — the Goad fire atlas maps buildings, and the caption says so](figures/1910.png)

The relational core is **time**: twelve surveys read together as one continuous retreat of
the lake, legible city-wide at the default zoom and still meaningful zoomed to a single
wharf (line weight and detail scale with zoom).

## Two metrics I rejected (and why they're not on the map)

- **"Hectares of lake filled in."** The polygon file looks like reclaimed land but is not:
  87–100 % of each year's polygons are house-sized (median 90–500 m²). They are **building
  footprints**, so their summed area measures developed land, not new lake. Summing them
  would have printed a confident, false number.
- **One "official" shoreline per year.** Deriving a single advancing line (southern-most
  point per longitude column) produced non-monotone "retreat then advance" and got hijacked
  by wharf fingers, the Don delta, and the Toronto Islands barrier. Any such line would be
  invented precision, so the map instead shows each survey unaltered. All 2,143 line
  features ship to the browser; none are filtered out.

## Files

```
index.html          page: panel, slider, legend, credits
style.json          Positron recoloured in Maputnik (exported from the editor)
js/main.js          MapLibre 6.19 module map: time ramp, cumulative reveal, deep-link
css/style.css       quiet pale UI so the coloured shoreline is the subject
data/shorelines.geojson  all 12 years' survey lines (props: year, source, kind) — 2,143 features
data/ref_1818.geojson    the fixed 1818 ghost line
data/ref_1910.geojson    1910 reference lines
data/meta.json           per-year stats (n, len_km, source, kind) driving the caption
figures/                   screenshots used above
decision-log.md            running record of every decision + what was checked
work/                      analysis scripts, overlays, mapshot shots
```

## How it's built

- **Basemap — the altered style (done in Maputnik):** I started from OpenFreeMap **Positron**
  (keyless, no token; the palest OSM style) and recoloured its own layers in the Maputnik
  editor, then exported `style.json`. The rule: *every context colour stays paler and less
  saturated than the shoreline ramp*, so the subject always wins. Key changes — ground to a
  warm paper white `#f7f4ee`, **water to a soft slate-blue `#c9dbe2`** (today's shoreline is
  doing analytic work, so it should read as "lake" yet stay paler than the 1910 teal), park/wood
  to barely-there sage, buildings/land-use to a faint warm tint, admin boundaries dimmed;
  roads/railways/waterway left alone (restraint). Sprite/glyphs stay absolute OpenFreeMap URLs,
  so labels render unchanged from the site.
- **Subject styling (in code):** a white glow under, and a slight vertical offset on, the
  current-year line lift it off the faint accumulated context; line width uses a zoom
  expression (≈1.6 px at z11 → 6 px at z16) so it stays legible at every scale. The map colour
  and the legend ramp are generated from the **same colour array**, so they can never drift
  apart. (The time logic — cumulative filters, per-year captions — lives in JS, not Maputnik;
  Maputnik handled the basemap palette, the code handles the relation.)
- **Deep link:** `index.html?year=1910` opens on that frame (also how a chosen frame is shared).
- **Projection:** data is WGS84 / CRS84, rendered in Web Mercator; all length/area numbers
  quoted in the log were measured in an equal-area projected CRS, never in degrees.

## Limitations / what I could not verify

- **Central harbour only, 1818–1910.** The one authoritative City dataset covers a 4.2 × 1.9
  km strip and stops at 1910 — no Port Lands, Toronto Islands fill, or Leslie Street Spit.
  I searched Toronto Open Data for other multi-year shoreline layers and found none, but did
  **not** check Toronto Public Library, TRCA, or Library and Archives Canada, so I make no
  claim that none exists.
- **"Source + year"** is the City's own reading of the `LAYER` field; I could not independently
  confirm each map's date against the map collection.
- **Survey vs fire-atlas split** is my reading of the geometry (stroke length, inland spread,
  feature counts) plus the Goad atlas's known purpose — well-supported, but a judgment, not a
  data field.

## Data credits

City of Toronto Open Data — **"Heritage Shoreline Evolution"** (Open Government Licence –
Toronto) · Basemap © OpenFreeMap (© OpenStreetMap contributors, © OpenMapTiles). Credits are
shown in the map's attribution control and in the on-page credits line.

## On my use of the LLM

I drove this with an LLM and let it **keep its own decision log** — [`decision-log.md`](decision-log.md)
records each choice and *what was checked before making it*, which is what turned two plausible
but wrong ideas into the honest version above.

**Where the LLM genuinely helped** was data triage, not just code. I gave it the dataset
expecting a city-wide shoreline and a "hectares reclaimed" number. Instead it measured the
files (`ogrinfo`, shapely) and reported back that the extent was only 4 km, the polygons were
building footprints, and a derived shoreline misbehaved. I reviewed each finding, and it's why
the map shows surveys as-drawn rather than a fabricated summary.

**The most important thing the LLM did was catch its own overclaim.** After rendering frames
and *reading the screenshots back*, it noticed the 1910 "shoreline" was really a blob of
Goad buildings and that its own caption ("km of shoreline drawn") was then dishonest for the
fire-atlas years — and fixed the wording to name what each map actually is. I verified this by
re-rendering the fire-atlas frame and confirming the new caption.

**Where I stayed in charge / where you should double-check it:** the LLM could not verify the
dates against the original map collection, and the survey-vs-atlas classification is its
inference, not a fact in the data — both are flagged in *Limitations*. It also could not check
archives outside Toronto Open Data, so the "narrow" scope was partly forced by what was
findable. The judgement calls worth a critical eye are exactly those two: *is the honest model
(surveys as-drawn, no derived shoreline) the right call for the story you want?* and *should
the fire-atlas years stay in the slider, or be separated from the true surveys?* Both are
creative choices I made deliberately — the log shows the reasoning so you can overrule them.
