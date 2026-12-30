---
paths:
  - "app/**/*.{tsx,css}"
  - "components/**/*.{tsx,css}"
---

# Every screen, every device

Target: 320px phones to 1920px desktops, portrait and landscape, touch, mouse and keyboard, in Safari, Chrome, Firefox and Edge. Most shoppers here will be on phones, so write the phone layout first and add `sm:` / `md:` / `lg:` for larger screens.

## Layout

- The page never scrolls sideways at any width. Wide things such as tables and chip rows scroll inside their own `overflow-x-auto` container.
- A bare `grid-cols-2` or higher applies at 320px too. Use it only when each cell still fits its longest content there. Forms start at one column.
- In flex and grid rows, give the text side `min-w-0` so long product names wrap or truncate instead of pushing the price or button out.
- Let content set the height. Where a section needs a viewport height, use `min-h-*` with `svh` or `dvh`, never a fixed `height` around text. Check it at 844x390, a phone on its side.
- On phones the bar with Home, Shop, Gifts, Cart and Account is fixed to the bottom (`PhoneBar` in `components/header.tsx`), except on product and checkout pages, which have their own. Its height is `--phone-bar`, which is 0 on wide and on very low screens; a page's own bar sets `--buy-bar`. The footer, cookie notice and messages keep clear of both.
- Bars fixed to the bottom need `pb-[env(safe-area-inset-bottom)]`, and the page needs matching bottom padding so the bar never covers content. The root layout sets `viewportFit: "cover"`, so these values are real.
- Sheets, modals and the cart scroll inside themselves on short screens, with the main action always reachable.

## Touch and input

- Tap targets are at least 44x44px for main actions and 24x24px for anything else. Enlarge the hit area with padding; the icon can stay small.
- Nothing may depend on hover. If a control appears on hover, show it by default and hide it only under `[@media(hover:hover)]`.
- Form fields use `text-base` on phones. iOS Safari zooms the page when a focused field is under 16px.
- Set `type`, `inputMode` and `autoComplete` on every field: `tel` for phone, `numeric` for PIN code and OTP, `postal-code`, `email`, `name`.

## Reading and access

- Body text is 14px or larger. Labels and badges are 11px or larger.
- Anything clickable is a real `button` or a link, with a visible focus style. Never nest a `button` inside a link; style the link instead.
- Icon-only controls have an `aria-label`. Every field has a label, not just a placeholder. Each page has one `h1`.
- Looping and large motion stops under `prefers-reduced-motion`.
- Text contrast is at least 4.5:1. Low-opacity text such as `text-walnut/50` or `text-white/35` usually fails.

## Images and speed

- Use `next/image` with a `sizes` value that matches the layout. Avoid `unoptimized` for product photos.
- Preload one image per page at most: the largest one visible on load. In this version `priority` is deprecated in favour of `preload`.
- Two images swapped with `hidden sm:block` both download when eager. Use one `picture`-style source set or leave them lazy.

## Before calling a UI change done

Run `npm run audit:screens -- --paths=<the page>` and look at the page at 320, 390, 768 and 1440. Then use the changed feature: open the menu, submit the form, add to cart. The audit runs Chrome only, so say so if Safari was not checked.
