# Drawing a wide festival scene

The scenes in `public/festivals` are drawn by Blender from code: every nut is a shape, falls into its bowl, and is photographed. No photo of somebody else is used, and the footer says that pictures are illustrations.

You need Python 3.13 with `bpy` (Blender as a Python package, about 400 MB) in a folder outside the project, and Pillow for the export:

```sh
python3.13 -m venv /some/scratch/env && /some/scratch/env/bin/pip install bpy
cd .claude/skills/festival/pictures
/some/scratch/env/bin/python draw.py winter 800 32 /some/scratch/out/winter.png > /some/scratch/out/winter.log 2>&1
```

1. Add a block for the scene in `scenes.py`: lights, ground, bowls, a few things that belong to the festival, then `view(); spots_out(...)`. Parts that exist: `table`, `candle_lantern`, `pine`, `cone`, `diya`, `marigold`, `powder`, `dust`, `blossom`, `material`.
2. Keep the left quarter of the wide picture empty, because the words stand there.
3. Try it small (800, 32 samples, one to two minutes). Look at it. Then draw the real ones: `<scene>` at 2400 and `<scene>-tall` at 1200, 72 samples, two to four minutes each on a Mac with an M chip. Two at a time is fine.
4. Run `export.py` on the folder. It writes four small files and prints the colour of the left edge for `colours.ground` and the places of the bowls for `lib/scenes.ts`.
5. Look at the banner at 390, 768, 1024, 1440 and 1920 px. The dots must sit on their bowls.

## The other pictures

The same two files draw the occasions, the groups, the 30 g heaps and the close-ups. `Handful` on the landing page shows the close-ups:

| Scene | Size | File |
| --- | --- | --- |
| `guests`, `kahwa`, `breakfast`, `cakes`, `mithai` | 1200 | `public/moments/` |
| `nuts`, `fruits` | 1400, 1800 | `public/products/group-*.jpg` |
| `handful`, `handful-tall` | 2000, 900 | `public/home/`, all six heaps in one picture. No page shows it at present |
| `close-almond`, `close-kernel`, `close-cashew` (W240), `close-cashew-320`, `close-apricot`, `close-date`, `close-cherry` | 1200 | `public/products/*-handful.jpg` |

The heaps hold 30 g: 26 almonds, 13 walnut halves, 16 cashews W240 or 21 W320, 4 apricots, 3 dates, 22 cherries. Keep these numbers true when you draw them again.
