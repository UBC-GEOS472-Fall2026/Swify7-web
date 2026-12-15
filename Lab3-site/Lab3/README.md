# Toronto's Moving Shoreline, 1818–1910

An interactive MapLibre map: twelve dated surveys of Toronto's harbour stacked on a time
slider, so you watch the city's edge get built out into the lake *as each source map
actually drew it*, nothing derived or invented.

![Four years of the map, 1818 / 1858 / 1871 / 1910](figures/all-years.png)

## The Map

**→ Working map:** 
`https://Swify7.github.io/Lab3/index.html`.

`https://camas.geog.ubc.ca/local-llm/u/2026-472-01/site/Lab3/index.html`

**Drag the slider.** The coloured line is the city's edge in that year; a faint grey 1818
line stays fixed so the widening gap *is* the moving shoreline. The line's colour runs on a
single land-ochre → lake-teal ramp tied to the legend, so colour always means "when".

## What I learned

I learned that Toronto's shoreline moved south over time. is real and various other things.
helped me see how Toronto’s waterfront extended into Lake Ontario. The modern shoreline provides a reference for locating the historical maps. Differences between the lines suggest waterfront change, although they also reflect differences in the original maps and how they were digitized.

The sources also appear to contain different kinds of information. Earlier maps show waterfront features, while later Goad atlas linework includes buildings and extends inland. This matters because the total length of those lines cannot consistently represent shoreline length. The captions therefore describe the Goad years as map linework.

The slider helped me examine these differences in the same place. Seeing the dates together raised questions about both the changing waterfront and the changing purposes of the maps used to represent it.
![1910 — the Goad fire atlas maps buildings, and the caption says so](figures/1910.png)

The relational core is **time**: twelve surveys read together as one continuous retreat of
the lake, legible city-wide at the default zoom and still meaningful zoomed to a single
wharf (line weight and detail scale with zoom).

## Why certain things are not on the map
I considered including an estimate of the hectares of lake filled in. The LLM’s analysis found many small polygons and interpreted them as building or block footprints. Their combined area would therefore be an unreliable measure of land reclamation. That interpretation would need checking against the original source documentation.

I also considered creating one shoreline for each year by selecting the southernmost points. The attempted method produced inconsistent results because features such as wharves, islands and the Don River mouth affected which points were selected. I kept the supplied linework instead. The combined dataset contains 2,143 features, which the slider displays according to their year.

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

I started with OpenFreeMap’s Positron basemap and adjusted its colours in Maputnik. I chose a pale background, light blue water and subdued land features so the historical linework would be easier to see. Two intended colour changes that did not save through Maputnik were applied directly to the exported style file, as recorded in the decision log.

The JavaScript gives the selected year a stronger line and keeps earlier years faintly visible. Line width changes with zoom. The line colours and legend use the same colour list to keep their appearance consistent. The map also reads a year from the page address, so adding ?year=1910 opens the 1910 view.

The data use longitude and latitude coordinates, and MapLibre displays them in Web Mercator. The decision log reports that measurements were calculated in a projected coordinate system. The exact projection and measurement procedure should be checked before relying on those figures.

## Limitations / what I could not verify

The dataset covers Toronto’s central harbour and ends in 1910. It provides a limited view of waterfront change and does not cover the full history of the Port Lands, Toronto Islands or Leslie Street Spit.

The dates and source names were taken from the dataset’s layer information. They have not been independently checked against every original historical map. The distinction between shoreline surveys and fire atlas material is an interpretation recorded during development and needs further source checking.

Differences between years may reflect changes in map coverage, purpose, surveying and digitization as well as changes on the ground. The space between historical linework and the modern shoreline should therefore be treated as a visual comparison. It has not been verified as an exact measure of reclaimed land.

## Data credits

City of Toronto Open Data — **"Heritage Shoreline Evolution"** (Open Government Licence –
Toronto) · Basemap © OpenFreeMap (© OpenStreetMap contributors, © OpenMapTiles). Credits are
shown in the map's attribution control and in the on-page credits line.

## On my use of the LLM

I drove this with an LLM and let it **keep its own decision log** — [`decision-log.md`](decision-log.md)
records each choice and *what was checked before making it*, which is what turned two plausible
but wrong ideas into the honest version above.

**Where the LLM helped** was data triage, not just code. I gave it the dataset
expecting a city-wide shoreline and a "hectares reclaimed" number. Instead it measured the
files (`ogrinfo`, shapely) and reported back that the extent was only 4 km, the polygons were
building footprints, and a derived shoreline misbehaved. I reviewed each finding, and it's why
the map shows surveys as-drawn rather than a fabricated summary.

After rendering frames
and *reading the screenshots back*, it noticed the 1910 "shoreline" was really a blob of
Goad buildings and that its own caption ("km of shoreline drawn") was then dishonest for the
fire-atlas years and fixed the wording to name what each map actually is. I verified this by
re-rendering the fire-atlas frame and confirming the new caption.

The LLM could not verify the
dates against the original map collection, and the survey-vs-atlas classification is its
inference, not a fact in the data, both are flagged in *Limitations*. It also could not check
archives outside Toronto Open Data, so the "narrow" scope was partly forced by what was
findable. The judgement calls worth a critical eye are exactly those two: *is the honest model
(surveys as-drawn, no derived shoreline) the right call for the story you want?* and *should
the fire-atlas years stay in the slider, or be separated from the true surveys?* Both are
creative choices I made deliberately, the log shows the reasoning so you can overrule them.
