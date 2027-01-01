"""Puts finished pictures into public/ and writes what lib/ needs to know.

    python export.py <folder>        <folder> holds <scene>.png, <scene>-tall.png, mark-<name>.png, trim-<name>.png and their .log files
"""
import os, re, sys
import numpy as np
from PIL import Image, ImageEnhance

source = sys.argv[1]
target = os.environ.get("TARGET") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/festivals")
# scene -> file name. The others are called like their scene.
FILES = {"winter": "winter", "moon": "evening", "holi": "holi", "spring": "blossom", "lamps": "lamps"}
FILES.update({name: name for name in ("newyear", *(f"newyear-{year}" for year in range(2027, 2041)), "christmas", "lohri", "kites", "republic", "independence", "eid", "herath",
                                      "baisakhi", "rakhi", "janmashtami", "ganesh", "onam", "navratri", "karwa")})
# How much the lights of a dark scene shine into the lens.
GLOW = {"newyear": .55, "christmas": .30, "eid": .35, "herath": .30, "karwa": .25, "navratri": .30, "ganesh": .20, "rakhi": .20}
PRODUCTS = dict(kernel="walnuts", walnut="walnuts", almond="almonds", cherry="cherries", cashew="cashews", date="dates", apricot="apricots")

def grade(image):
    return ImageEnhance.Color(ImageEnhance.Contrast(image.convert("RGB")).enhance(1.04)).enhance(1.10)

def daylight(image):
    """Lamp light turns everything orange. This gives the nuts their own colour back."""
    a = np.asarray(image.convert("RGB")) / 255.
    a = np.stack([a[..., 0] ** 1.06, a[..., 1] ** (1 / 1.07), a[..., 2] ** (1 / 1.35)], -1)
    grey = (a * [.3, .59, .11]).sum(-1, keepdims=True)
    return Image.fromarray((np.clip(grey + (a - grey) * .92, 0, 1) * 255).astype("uint8"))

def blur(a, r):
    """A soft blur for numbers of any size. Pillow's own blur only takes 0 to 255."""
    small = max(1, int(r / 5)); h, w = a.shape[:2]; r = r / small; n = max(1, int(r * 3)); g = np.exp(-.5 * (np.arange(-n, n + 1) / r) ** 2); g /= g.sum(); out = []
    for c in range(a.shape[2]):
        b = np.asarray(Image.fromarray(a[..., c].astype("float32")).resize((max(1, w // small), max(1, h // small)), Image.BOX))
        for _ in range(2):
            b = np.apply_along_axis(lambda row: np.convolve(np.pad(row, n, mode="edge"), g, "valid"), 1, b).T
        out.append(np.asarray(Image.fromarray(b.astype("float32")).resize((w, h), Image.BICUBIC)))
    return np.stack(out, -1)

screen = lambda a, light: Image.fromarray((np.clip(1 - (1 - a) * (1 - np.clip(light, 0, 1)), 0, 1) * 255).astype("uint8"))

def glow(image, strength):
    """Light spreads a little in a lens. Without it, flames and sparklers look cut out."""
    a = np.asarray(image.convert("RGB")).astype("float32") / 255; k = image.width / (2400 if image.width > image.height else 1700)
    m = np.clip((a.max(-1, keepdims=True) - .80) / .20, 0, 1) ** 2 * a
    m = np.clip(m - blur(m, 60 * k) * 1.6, 0, 1)   # a white bowl is bright all over; only small lights shine
    return screen(a, (blur(m, 9 * k) * .5 + blur(m, 34 * k) * 1.3 + blur(m, 110 * k) * 2.2) * strength * np.array([1., .80, .52]))

def with_fire(image, path):
    """Lays the flames over the picture: draw.py takes them on their own, out of focus and in their own colours."""
    if not os.path.exists(path):
        return image
    a = np.asarray(image.convert("RGB")).astype("float32") / 255; f = np.asarray(Image.open(path).convert("RGBA")).astype("float32") / 255
    k = image.width / (2400 if image.width > image.height else 1700); c = f[..., :3] * f[..., 3:]
    # Its light reaches the whole yard, so the night around it is brown and not black.
    h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w]; far = np.exp(-(np.hypot(x - w * .68, y - h * .28) / (w * .62)) ** 1.6)[..., None]
    night = np.array([.145, .046, .014]) * (.55 + .45 * far)
    return screen(a, c + blur(c, 16 * k) * .35 + blur(c, 70 * k) * .55 + blur(c, 220 * k) * .50 + night)

def with_shadow(image, down, soft, dark, wraps=False):
    """A garland hangs a little in front of the page. `wraps`: its shadow goes on over the edge, like the garland itself."""
    a = np.asarray(image.convert("RGBA")).astype("float32") / 255
    wide = np.concatenate([a] * 3, 1) if wraps else a
    s = np.roll(blur(wide[..., 3:], soft)[..., 0], down, 0); s[:down] = 0
    s = (s[:, a.shape[1]:a.shape[1] * 2] if wraps else s) * dark; top = a[..., 3]; alpha = top + s * (1 - top)
    rgb = (a[..., :3] * top[..., None] + np.array([.16, .10, .05]) * (s * (1 - top))[..., None]) / np.maximum(alpha, 1e-4)[..., None]
    return Image.fromarray((np.clip(np.concatenate([rgb, alpha[..., None]], -1), 0, 1) * 255).round().astype("uint8"), "RGBA")

os.makedirs(os.path.join(target, "ornaments"), exist_ok=True)

# What travels through the whole shop: the garland under the header and the small sign.
for path in sorted(os.listdir(source)):
    kind, _, name = path.removesuffix(".png").partition("-")
    if kind in ("mark", "trim") and path.endswith(".png"):
        image = Image.open(os.path.join(source, path))
        image = with_shadow(image, 4, 5, .34, True) if kind == "trim" else with_shadow(image, 3, 4, .26)
        image.save(os.path.join(target, "ornaments", f"{name}-{kind}.webp"), quality=60 if kind == "trim" else 80, method=6, alpha_quality=70 if kind == "trim" else 90)

# Square and wide pictures of the home and product pages: scene -> file in public/
PAGES = {
    **{name: f"moments/{name}.jpg" for name in ("guests", "kahwa", "breakfast", "cakes", "mithai")},
    "nuts": "products/group-nuts.jpg", "fruits": "products/group-fruits.jpg",
    **{f"close-{scene}": f"products/{name}-handful.jpg" for scene, name in dict(
        almond="almonds", kernel="walnuts", cashew="cashews", apricot="apricots", date="dates", cherry="cherries").items()},
    "close-cashew-320": "products/cashews-w320-handful.jpg",
}
for scene, name in PAGES.items():
    path = os.path.join(source, f"{scene}.png")
    if os.path.exists(path):
        grade(Image.open(path)).save(os.path.join(target, "..", name), quality=84, optimize=True, progressive=True)
        print(name)
for scene, name, widths in (("handful", "handful", (1200, 2000)), ("handful-tall", "handful-phone", (600, 900))):
    path = os.path.join(source, f"{scene}.png")
    if os.path.exists(path):
        image = grade(Image.open(path))
        for width in widths:
            image.resize((width, int(image.height * width / image.width)), Image.LANCZOS).save(os.path.join(target, f"../home/{name}-{width}.webp"), quality=80, method=6)
        print(name)

for scene, name in FILES.items():
    spots = {}
    for tall, suffix, widths, quality in (("", "", (1600, 2400), 80), ("-tall", "-phone", (800, 1200), 78)):
        path = os.path.join(source, f"{scene}{tall}.png")
        if not os.path.exists(path):
            continue
        image = Image.open(path)
        image = with_fire(image, path.replace(".png", "-fire.png"))
        lights = GLOW.get(scene.split("-")[0])
        if lights:
            image = glow(image, lights)
        image = grade(daylight(image) if scene == "lamps" else image)
        if not tall:
            edge = image.crop((0, int(image.height * .2), int(image.width * .05), int(image.height * .8)))
            print(name, "colours.ground: #%02X%02X%02X" % edge.resize((1, 1), Image.BOX).getpixel((0, 0)))
        for width in widths:
            image.resize((width, int(image.height * width / image.width)), Image.LANCZOS).save(os.path.join(target, f"{name}{suffix}-{width}.webp"), quality=quality, method=6)
        found = re.search(r"SPOTS (.*)", open(path.replace(".png", ".log")).read())
        spots[tall] = {food: (x, y) for food, x, y in eval(found.group(1).split(" ", 1)[1])} if found else {}
    lines = [f"{{ slug: {PRODUCTS[food]}, wide: [{x:g}, {y:g}], phone: [{spots['-tall'][food][0]:g}, {spots['-tall'][food][1]:g}] }}"
             for food, (x, y) in spots.get("", {}).items() if food in PRODUCTS and food in spots.get("-tall", {})]
    if lines:
        print(f'  "{name}": {{ files: "/festivals/{name}", spots: [\n    ' + ",\n    ".join(lines) + ",\n  ] },")
