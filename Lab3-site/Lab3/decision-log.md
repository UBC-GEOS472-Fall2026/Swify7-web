# Decision log — "Toronto's Moving Shoreline, 1818–1910"

Running record of the decisions made building this map, with what I checked before
each one. Written as I went so the reasoning is auditable, not tidied up afterwards.

---

## 1. Subject: from "city-wide shoreline" to "the harbour's edge"
**Brief I started with:** Toronto's moving shoreline, city-wide, order-in-time.

**What the only authoritative dataset actually covers.** City of Toronto Open Data,
*"Heritage Shoreline Evolution"* (Open Government Licence – Toronto). Its own notes:
"a spatial geographical file that shows Toronto's historical shoreline development from
1818 to 1910." I downloaded both shapefiles and measured them rather than trusting the title:

| check | measured result |
|---|---|
| years present (the `LAYER` field = source map + year) | 1818, 1827, 1833, 1842, 1851, 1858, 1871, 1878, 1884, 1893, 1903, 1910 |
| geographic extent | 4.2 × 1.9 km — central harbour only (≈ Strachan/Spadina east to the Don mouth) |
| anything after 1910? | none. No Port Lands, no Toronto Islands fill, no Billy Bishop, no Leslie Street Spit |

So "city-wide" and "to the present" were both impossible from sourced data. I searched
Toronto Open Data for `coastline, waterfront, harbour, lakefront, reclamation, port lands,
bathymetry` and found no other multi-year shoreline layer. I did **not** check Toronto
Public Library's georeferenced collection, TRCA, or Library and Archives Canada, so I make
no claim that no city-wide series exists — only that I did not find one here.

**Decision (confirmed with the student):** go narrow and deep — one place, twelve dated
surveys, 1818→1910. The insight is *how fast and where the edge moved*, which a 4 km strip
shows better than a whole city ever could. This traded the city-wide scope for real sourced
data and a sharp story.

## 2. Metric I rejected: "hectares of lake filled in"
The polygon file looks like reclaimed land, and "hectares filled per decade" is the obvious
choropleth-style number. I computed it and it is **wrong**. Polygon areas per year:

- median polygon area 90–500 m²; **87–100 % of every year's polygons are under 2,000 m²**
  (one city block). Only Bonycastle 1833 has a single 8.7 ha feature.

Real reclamation parcels are not hundreds of house-sized slivers. These polygons are
**building and block footprints**, so their summed area measures *developed land*, not new
lake. Quoting "38 ha reclaimed in 1884" would have been a fabricated statistic. Dropped.

## 3. Geometry I rejected: a synthetic "shoreline per year"
I tried to derive one clean advancing shoreline per year (southern-most mapped point in
each longitude column). Two failures showed it was not trustworthy:

- `min latitude per year` was **non-monotone** (−282, −378, −37, … metres) — a real
  advancing shore does not retreat then advance.
- Column minima were hijacked by south-pointing wharf fingers, the Don River delta, and
  the **Toronto Islands barrier**, which pins the southern-most point at ~43.636° from 1833
  on — the islands are not the mainland shore advancing.

Forcing one "official" line per year would have been **false precision invented by me**, not
data from the City. **Decision: show each shoreline exactly as its source map drew it.**
The map reveals them in order; no geometry is derived, smoothed, or interpolated. Nothing
is filtered out either — all 2,143 line features are in the browser.

## 4. The relation, made visible
Order in time is the primary relation. Two devices carry it:

- **Cumulative reveal.** The slider shows every shoreline up to the chosen year, with the
  current year thick + white-outlined so it reads as "now", earlier years faint behind.
  Fanning them out turns the twelve surveys into one continuous retreat of the lake.
- **Fixed 1818 ghost.** A faint dashed grey 1818 shoreline stays put every frame, so the
  widening gap between it and the coloured line *is* the moving shoreline.

A single time-ramp colour (land-ochre 1818 → lake-teal 1910) ties every line to the legend
bar; the map colour and the legend are generated from the **same colour array** so they can
never drift apart.

## 5. Second honesty fix: surveys vs fire atlas
Viewing the frames (mapshot, read back as images) showed the data has **two regimes**:

- **1818–1858** (Phillpotts, Chewett, Bonycastle, Cane, Dennis & Fleming, Boulton) are
  **shoreline surveys** — sparse strokes on the water's edge.
- **1884–1910** (Goad atlas; 1871/1878 undated surveys) are **fire-insurance maps** that
  draw buildings, so their lines spread inland (Goad 1884 = 460 features, 92 km).

So the caption no longer claims every year is a shoreline. Survey years say "km of
shoreline"; Goad years say "km of map linework" with a note that the atlas maps buildings
too. The panel says the same. I kept showing Goad (it *does* show how far the city had
built out) but I stopped calling its buildings "shoreline".

## 6. Visual design
Quiet pale context + one strong subject, per the brief.
- **Basemap (recoloured in Maputnik):** started from OpenFreeMap Positron (keyless — already
  the palest OpenStreetMap style) and edited its own layers in the Maputnik editor, exported to
  `style.json`. Rule: every context colour stays paler/less-saturated than the shoreline ramp.
  Ground → warm paper `#f7f4ee`; **water → slate-blue `#c9dbe2`** so today's shoreline reads as
  "lake" (the analytic gap to each survey) yet stays paler than the 1910 teal; park/wood → sage,
  buildings/land-use → faint warm tint, admin boundaries dimmed; roads/railways left quiet.
  Sprite/glyphs stay absolute OpenFreeMap URLs so labels render. (The student did the pass; the
  `background` and `landcover_wood` edits didn't save in the editor, so those two chosen hexes
  were applied to `style.json` directly to finish the student's intent — no new colour decisions.)
- **Subject:** coloured shoreline with a white glow underneath + slight translate, so the
  current year floats above the basemap and the faint context.
- **Projection:** data is WGS84 (CRS84); MapLibre renders in Web Mercator. Lengths/areas in
  this log were measured in an equal-area Canada Albers (EPSG:3005-family), never in 4326.

## 7. Verification
- `mapshot` on the start frame and on `?year=1858` / `?year=1910` deep-links:
  map loaded, 1 canvas, **problems: none**, my four layers (`ref1818, accum, current,
  current-glow`) drawn on top.
- I read the screenshots back and judged them — which is how the two honesty problems above
  (reclaimed-area metric, buildings-as-shoreline) were caught, not assumed.

## 8. What I could not verify
- No city-wide or post-1910 shoreline exists *that I found here*; other archives were not checked.
- The "source + year" reading of `LAYER` is the City's own readme; I could not independently
  confirm each map's date against the map collection.
- The survey-vs-fire-atlas split is my reading of the geometry (stroke length, inland spread,
  feature counts) plus the Goad atlas's known purpose — reasonable, but a judgment, not a
  field in the data.
