/**
 * Shows where a product went: its picture flies from the button's card into the cart sign that is in
 * sight, in the header or in the bar at the foot of a phone. Mark the card with data-flies and the
 * sign with data-cart. Without a picture, a sign or the wish for movement nothing happens.
 */
export function flyToCart(button: Element | null) {
  if (!button || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const picture = button.closest("[data-flies]")?.querySelector("img");
  // Only a sign that nothing covers. While the cart is open it lies over them.
  const target = [...document.querySelectorAll("[data-cart]")].filter((element) => {
    const box = element.getBoundingClientRect();
    return box.width > 0 && element.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2));
  }).at(-1);
  const sign = target?.getBoundingClientRect();
  const from = picture?.getBoundingClientRect();
  if (!picture || !sign || !from?.width) return;

  // From a large card only the middle of the picture flies, so it never covers the page.
  const size = Math.min(from.width, from.height, 120);
  const copy = document.createElement("img");
  copy.src = picture.currentSrc || picture.src;
  copy.alt = "";
  copy.setAttribute("aria-hidden", "true");
  const left = from.left + (from.width - size) / 2, top = from.top + (from.height - size) / 2;
  Object.assign(copy.style, { position: "fixed", left: `${left}px`, top: `${top}px`, width: `${size}px`, height: `${size}px`, objectFit: "cover", borderRadius: "0.75rem", zIndex: "60", pointerEvents: "none" });
  document.body.append(copy);
  const x = sign.left + sign.width / 2 - left - size / 2, y = sign.top + sign.height / 2 - top - size / 2;
  copy.animate(
    [
      { transform: "none", borderRadius: "0.75rem" },
      { transform: `translate(${x * 0.55}px, ${y * 0.55 - 36}px) scale(0.6)`, borderRadius: "1.5rem", offset: 0.55 },
      { transform: `translate(${x}px, ${y}px) scale(0.12)`, borderRadius: "50%", opacity: 0.6 },
    ],
    { duration: 480, easing: "cubic-bezier(0.45, 0, 0.3, 1)" }
  ).finished.then(() => celebrate(target!, sign)).finally(() => copy.remove()).catch(() => {});
}

/** While a festival runs, a few of its signs fly up where the product landed: stars at New Year, lamps at Diwali. */
function celebrate(target: Element, { left, top, width, height }: DOMRect) {
  const shop = target.closest("[data-festival]");
  for (const turn of shop ? [-76, -38, 0, 38, 76] : []) {
    const piece = document.createElement("span");
    piece.className = "festival-mark";
    piece.setAttribute("aria-hidden", "true");
    Object.assign(piece.style, { position: "fixed", left: `${left + width / 2 - 10}px`, top: `${top + height / 2 - 10}px`, width: "20px", height: "20px", zIndex: "60", pointerEvents: "none" });
    shop!.append(piece);
    // Away from the nearer edge of the screen: down from the header, up from the bar at the foot.
    const way = top < innerHeight / 2 ? 1 : -1, angle = (turn * Math.PI) / 180;
    piece.animate(
      [{ transform: "scale(0.3)" }, { transform: `translate(${Math.sin(angle) * 52}px, ${Math.cos(angle) * 52 * way}px) rotate(${turn * 2}deg) scale(1.1)` }],
      { duration: 420, easing: "cubic-bezier(0.1, 0.7, 0.3, 1)" }
    );
    // On its own, or the quick start of the movement would fade them before anyone sees them.
    piece.animate([{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }], 420).finished.finally(() => piece.remove()).catch(() => {});
  }
}
