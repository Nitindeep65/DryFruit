/**
 * Shows where a product went: its picture flies from the button's card into the cart sign that is in
 * sight, in the header or in the bar at the foot of a phone. Mark the card with data-flies and the
 * sign with data-cart. Without a picture, a sign or the wish for movement nothing happens.
 */
export function flyToCart(button: Element | null) {
  if (!button || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const picture = button.closest("[data-flies]")?.querySelector("img");
  // Only a sign that nothing covers. While the cart is open it lies over them.
  const sign = [...document.querySelectorAll("[data-cart]")].flatMap((element) => {
    const box = element.getBoundingClientRect();
    return box.width > 0 && element.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)) ? [box] : [];
  }).at(-1);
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
  ).finished.finally(() => copy.remove()).catch(() => {});
}
