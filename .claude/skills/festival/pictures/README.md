# Drawing the festival pictures

Everything in `public/festivals` is drawn from code. Blender models each nut, lets it fall into its bowl and takes the picture. No photo of somebody else is used, and the footer says that pictures are illustrations.

You need Python with `bpy` (Blender as a Python package, about 400 MB), `numpy` and `pillow`, in a folder outside the project. Each `bpy` wants one version of Python: these pictures were drawn with 5.0 on Python 3.11.

```sh
python3.11 -m venv /some/scratch/env && /some/scratch/env/bin/pip install bpy pillow
cd .claude/skills/festival/pictures
/some/scratch/env/bin/python draw.py winter 800 32 /some/scratch/out/winter.png > /some/scratch/out/winter.log 2>&1
```

| File | What is in it |
| --- | --- |
| `draw.py` | starts everything: the nuts, the bowls, the camera |
| `scenes.py` | the first scenes, and those of the home and product pages |
| `festive.py` | one wide scene for each festival |
| `props.py` | what stands in them: balloons, clock, fire, kites, pots, feathers, rakhis, sweets, lamps |
| `ornaments.py` | the garlands and signs |
| `lights.py` | fireworks and dry colour. Needs no Blender |
| `export.py` | makes the small files for the site |

## A wide scene

1. Add a function to `festive.py` and name it in `FESTIVE`: lights, ground, bowls, and a few things that belong to the festival. Look at the others first: most parts exist in `props.py`.
2. Keep the left quarter of the wide picture empty, because the words stand there. The upper edge disappears under the garland.
3. Try it small (800, 32 samples, one to two minutes). Look at it. Then draw the real ones: `<scene>` at 2400 and `<scene>-tall` at 1200, 72 samples. Each takes some minutes on a Mac with an M chip, those with many lights longer.
4. Run `export.py` on the folder. It writes four small files and prints the colour of the left edge for `colours.ground` and the places of the bowls for `lib/scenes.ts`.
5. Look at the banner at 390, 768, 1024, 1440 and 1920 px. The dots must sit on their bowls. A bowl that shows something we do not sell, such as popcorn or sweets, gets no dot.

New Year's picture shows the year in balloons. It comes from outside the program:

```sh
YEAR=2029 python draw.py newyear 2400 72 …/newyear-2029.png
YEAR=2029 python draw.py newyear-tall 1200 72 …/newyear-2029-tall.png
```

Then add `"newyear-2029"` to `lib/scenes.ts`. Its bowls stand where they always stand.

## A garland and a sign

Add a block to `trim()` and one to `mark()` in `ornaments.py`, then draw them without a background:

```sh
python draw.py trim-<name> 1280 64 …/trim-<name>.png     # one tile, eight times as wide as it is high
python draw.py mark-<name> 224 64 …/mark-<name>.png
```

- The right edge of the tile meets its left edge. What is made inside `with tile():` is repeated beside itself, so nothing is cut there.
- The garland is 48 px high on phones and 88 px in the banner of a computer. Few large things read better than many small ones, and nothing may reach the lower edge.
- The sign is seen at 24 px beside the greeting. One thing, large.
- Look at both on white and on the festival's own colour.

`export.py` adds a soft shadow and writes both to `public/festivals/ornaments/`.

## Fireworks and colour

`python lights.py <folder>` writes the three fireworks and the four clouds of powder. Copy them to `public/festivals/`.

## The pictures of other pages

`scenes.py` also draws the occasions, the groups, the 30 g heaps and the close-ups. `Handful` on the landing page shows the close-ups:

| Scene | Size | File |
| --- | --- | --- |
| `guests`, `kahwa`, `breakfast`, `cakes`, `mithai` | 1200 | `public/moments/` |
| `nuts`, `fruits` | 1400, 1800 | `public/products/group-*.jpg` |
| `handful`, `handful-tall` | 2000, 900 | `public/home/`, all six heaps in one picture. No page shows it at present |
| `close-almond`, `close-kernel`, `close-cashew` (W240), `close-cashew-320`, `close-apricot`, `close-date`, `close-cherry` | 1200 | `public/products/*-handful.jpg` |

The heaps hold 30 g: 26 almonds, 13 walnut halves, 16 cashews W240 or 21 W320, 4 apricots, 3 dates, 22 cherries. Keep these numbers true when you draw them again.
