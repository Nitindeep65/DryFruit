"""Puts finished scenes into public/festivals and prints what lib/ needs to know.

python export.py <folder with <scene>.png, <scene>-tall.png and their .log files>
"""
import os, re, sys
import numpy as np
from PIL import Image, ImageEnhance

source = sys.argv[1]
target = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../../public/festivals")
FILES = dict(winter="winter", moon="evening", holi="holi", spring="blossom", lamps="lamps")  # scene -> file name

def grade(image):
    return ImageEnhance.Color(ImageEnhance.Contrast(image.convert("RGB")).enhance(1.04)).enhance(1.10)

def daylight(image):
    """Lamp light turns everything orange. This gives the nuts their own colour back."""
    a = np.asarray(image.convert("RGB")) / 255.
    a = np.stack([a[..., 0] ** 1.06, a[..., 1] ** (1 / 1.07), a[..., 2] ** (1 / 1.35)], -1)
    grey = (a * [.3, .59, .11]).sum(-1, keepdims=True)
    return Image.fromarray((np.clip(grey + (a - grey) * .92, 0, 1) * 255).astype("uint8"))

os.makedirs(target, exist_ok=True)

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
    for tall, suffix, widths, quality in (("", "", (1600, 2400), 80), ("-tall", "-phone", (800, 1200), 78)):
        path = os.path.join(source, f"{scene}{tall}.png")
        if not os.path.exists(path):
            continue
        image = Image.open(path)
        image = grade(daylight(image) if scene == "lamps" else image)
        if not tall:
            edge = image.crop((0, int(image.height * .2), int(image.width * .05), int(image.height * .8)))
            print(name, "colours.ground: #%02X%02X%02X" % edge.resize((1, 1), Image.BOX).getpixel((0, 0)))
        for width in widths:
            image.resize((width, int(image.height * width / image.width)), Image.LANCZOS).save(os.path.join(target, f"{name}{suffix}-{width}.webp"), quality=quality, method=6)
        spots = re.search(r"SPOTS (.*)", open(path.replace(".png", ".log")).read())
        print(name + suffix, spots and spots.group(1))
