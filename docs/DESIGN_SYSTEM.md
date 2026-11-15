# Design System — YogaWithDevotion

Every colour, font size and spacing value in this project comes from here.
These are the exact tokens used in the approved design mockups.

**The rule: if a value is not in this file, it does not go in the code.**

---

## 1. Why tokens, not hex codes

A raw colour in a component breaks three things at once: dark mode, future
rebrands, and consistency between whoever writes the next component.

```tsx
// ✗ Wrong — three bugs in one line
<div className="bg-[#FBF6EF] text-[#1E1713] border-[#E7DCCC]">

// ✗ Also wrong — Tailwind defaults are not our palette
<div className="bg-white text-gray-900 border-gray-200">

// ✗ Wrong — tokens already handle dark mode
<div className="bg-white dark:bg-gray-900">

// ✓ Right — one class, correct in both themes
<div className="bg-surface text-ink border border-line">
```

**The one exception:** email HTML and the generated share image can't read
CSS variables, so they take the light-theme values from `lib/brand-colors.ts`.
Nothing else imports that file. Change a light token here and in
`app/globals.css`, and update it there too.

---

## 2. The palette

### Light mode

| Token | Hex | Use for |
|---|---|---|
| `bg` | `#FBF6EF` | Page background (warm cream) |
| `sand` | `#F3EBDF` | Tinted section bands |
| `surface` | `#FFFFFF` | Cards, inputs, raised panels |
| `ink` | `#1E1713` | Primary text, headings |
| `muted` | `#6B5A4E` | Body text, descriptions |
| `faint` | `#80695A` | Captions, metadata, timestamps |
| `line` | `#E7DCCC` | Borders, dividers |
| `saffron` | `#E8862B` | Primary action, brand accent |
| `saffron-ink` | `#9A5411` | Saffron as *text* on light backgrounds |
| `saffron-soft` | `#FDF0E0` | Accent tint backgrounds |
| `saffron-line` | `#F2D7B6` | Accent borders |
| `on-saffron` | `#16110E` | Text on a saffron fill |
| `green` | `#1F6F5C` | Secondary action, success, "included" |
| `green-ink` | `#155345` | Green as text on light |
| `green-soft` | `#E4F1EC` | Green tint backgrounds |
| `on-green` | `#FFFFFF` | Text on a green fill |
| `danger` | `#A32D1F` | Destructive actions, errors |

### Media surfaces (stay dark in both themes)

Video is dark by nature. These do not flip with the theme.

| Token | Light | Dark |
|---|---|---|
| `cinema` | `#16110E` | `#0D0A08` |
| `cinema-2` | `#241B16` | `#1A1511` |
| `cinema-line` | `#3A2C24` | `#342B23` |
| `on-cinema` | `#FBF6EF` | `#F6F1E9` |
| `on-cinema-2` | `#C7B5A5` | `#B6A797` |

Use these **only** for: the hero video band, video players, lesson thumbnails,
and the dashboard "continue watching" card. Nowhere else.

### Loading placeholders

`shimmer-base` (`#EDE3D4` light, `#221C17` dark) is the placeholder block and
`shimmer-highlight` (`#FAF4EA` light, `#2E2620` dark) the band that sweeps across it,
in the `shimmer` utility (`components/ui/Skeleton.tsx`). Use them nowhere else.

### Brand marks (same in both themes)

The real colours of the social networks, so their logos are recognised at a glance.

| Token | Value |
|---|---|
| `instagram-start` / `instagram-middle` / `instagram-end` | `#FEDA75` / `#D62976` / `#4F5BD5` (gradient) |
| `youtube` | `#FF0000` |
| `facebook` | `#0866FF` |
| `on-brand` | `#FFFFFF` |

Use these **only** for social logos (the "Join my community" cards). Never for
buttons, text or anything else.

### Dark mode

Same token names, different values. Components never need to know.

| Token | Hex |
|---|---|
| `bg` | `#14110E` |
| `sand` | `#1E1914` |
| `surface` | `#1C1713` |
| `ink` | `#F6F1E9` |
| `muted` | `#B6A797` |
| `faint` | `#9A8B7B` |
| `line` | `#342B23` |
| `saffron` | `#F0953C` |
| `saffron-ink` | `#F0953C` |
| `saffron-soft` | `#2A1D12` |
| `saffron-line` | `#4A3520` |
| `on-saffron` | `#14110E` |
| `green` | `#3DA98D` |
| `green-ink` | `#3DA98D` |
| `green-soft` | `#16241F` |
| `on-green` | `#0E1A16` |
| `danger` | `#E8775F` |

---

## 3. Setup

### `app/globals.css`

```css
@import "tailwindcss";

:root {
  --bg: #FBF6EF;
  --sand: #F3EBDF;
  --surface: #FFFFFF;
  --ink: #1E1713;
  --muted: #6B5A4E;
  --faint: #80695A;
  --line: #E7DCCC;
  --saffron: #E8862B;
  --saffron-ink: #9A5411;
  --saffron-soft: #FDF0E0;
  --saffron-line: #F2D7B6;
  --on-saffron: #16110E;
  --green: #1F6F5C;
  --green-ink: #155345;
  --green-soft: #E4F1EC;
  --on-green: #FFFFFF;
  --danger: #A32D1F;

  --cinema: #16110E;
  --cinema-2: #241B16;
  --cinema-line: #3A2C24;
  --on-cinema: #FBF6EF;
  --on-cinema-2: #C7B5A5;
}

.dark {
  --bg: #14110E;
  --sand: #1E1914;
  --surface: #1C1713;
  --ink: #F6F1E9;
  --muted: #B6A797;
  --faint: #9A8B7B;
  --line: #342B23;
  --saffron: #F0953C;
  --saffron-ink: #F0953C;
  --saffron-soft: #2A1D12;
  --saffron-line: #4A3520;
  --on-saffron: #14110E;
  --green: #3DA98D;
  --green-ink: #3DA98D;
  --green-soft: #16241F;
  --on-green: #0E1A16;
  --danger: #E8775F;

  --cinema: #0D0A08;
  --cinema-2: #1A1511;
  --cinema-line: #342B23;
  --on-cinema: #F6F1E9;
  --on-cinema-2: #B6A797;

  color-scheme: dark;
}

@theme inline {
  --color-bg: var(--bg);
  --color-sand: var(--sand);
  --color-surface: var(--surface);
  --color-ink: var(--ink);
  --color-muted: var(--muted);
  --color-faint: var(--faint);
  --color-line: var(--line);
  --color-saffron: var(--saffron);
  --color-saffron-ink: var(--saffron-ink);
  --color-saffron-soft: var(--saffron-soft);
  --color-saffron-line: var(--saffron-line);
  --color-on-saffron: var(--on-saffron);
  --color-green: var(--green);
  --color-green-ink: var(--green-ink);
  --color-green-soft: var(--green-soft);
  --color-on-green: var(--on-green);
  --color-danger: var(--danger);
  --color-cinema: var(--cinema);
  --color-cinema-2: var(--cinema-2);
  --color-cinema-line: var(--cinema-line);
  --color-on-cinema: var(--on-cinema);
  --color-on-cinema-2: var(--on-cinema-2);

  --font-display: "Instrument Serif", Georgia, serif;
  --font-body: "Figtree", system-ui, sans-serif;
}

body {
  background: var(--bg);
  color: var(--ink);
  font-family: var(--font-body);
}
```

### Theme switching — no library needed

Next.js 16 documents an inline-script approach. It applies the saved theme
**before the browser paints**, so there is no flash and no extra dependency.

```tsx
// app/layout.tsx
const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(t==="dark"||t==="light"){document.documentElement.setAttribute("data-theme",t)}}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${instrumentSerif.variable} ${figtree.variable} h-full`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
```

Three things make this work:

1. **No saved choice means light.** Every visitor starts in light mode on every
   device, whatever their OS setting; dark only applies once they pick it with
   the toggle (`:root[data-theme="dark"]`). There is deliberately no
   `prefers-color-scheme` rule.
2. **`suppressHydrationWarning` on `<html>` is required.** The script changes the
   DOM before React hydrates, so the markup deliberately differs.
3. **The script is in `<head>`**, so it runs before any content paints.

> We do **not** use `next-themes`. The six lines above do the same job with no
> dependency to maintain — see the "boring technology" principle in `CLAUDE.md`.

The script itself lives in `lib/theme.ts` (`themeInitScript`), alongside the
storage key and `Theme` type the toggle shares.

The toggle itself is a Client Component (`components/ui/ThemeToggle.tsx`). It must
not render theme-dependent content until mounted, or the server HTML and the
first client render disagree:

```tsx
const [activeTheme, setActiveTheme] = useState<Theme | null>(null);
useEffect(() => setActiveTheme(getActiveTheme()), []);
if (activeTheme === null) return <div className="size-10" aria-hidden="true" />;
```

Returning a same-sized placeholder keeps the header from shifting on load.

---

## 4. Typography

Two faces. No others.

| Role | Font | Where |
|---|---|---|
| Display | **Instrument Serif** (400, 400 italic) | Headings 26px and above |
| Body | **Figtree** (400/500/600/700) | Everything else, including small headings |

**The 26px rule:** 26px and up uses the serif at weight 400. Below that, use
Figtree at 600/700. Instrument Serif has no bold — asking for `font-bold` on it
produces an ugly synthesised fake.

Italic is the emphasis device: *"Practice with **devotion**"*. Use it on one
word per headline, no more.

### Scale

| Use | Size | Font | Weight | Tracking |
|---|---|---|---|---|
| Hero h1 | 56–70px | display | 400 | -1.4px |
| Page h1 | 44–52px | display | 400 | -1.4px |
| Section h2 | 36–60px | display | 400 | -0.7px |
| Card title | 18–22px | body | 600 | -0.2px |
| Body large | 17–18px — default body size from 768px up | body | 400 | normal |
| Body | 16px on phones | body | 400 | normal |
| Small / meta | 13–14px | body | 400 | normal |
| Eyebrow label | 12.5px | body | 700 | +2.2px, uppercase |

```tsx
// Hero
<h1 className="font-display text-6xl md:text-7xl tracking-tight text-ink">
  Practice with <em className="italic">devotion</em>
</h1>

// Card title
<h3 className="font-body text-xl font-semibold text-ink">Morning Mobility</h3>

// Eyebrow
<p className="text-xs font-bold uppercase tracking-[0.18em] text-saffron-ink">
  The course library
</p>
```

---

## 5. Spacing, radius, layout

- **Spacing:** multiples of 4 only — 4, 8, 12, 16, 24, 32, 48, 64, 96, 120
- **Section padding:** `py-20 md:py-24` (80px → 96px). Adjacent sections on the same background add up, so do not go larger.
- **Container:** `max-w-[1400px] mx-auto px-5 md:px-10` — wide for grids and images; keep paragraphs to `max-w-2xl` or narrower (≈65 characters a line)
- **Nav links:** 15px, `font-medium`
- **Motion:** `reveal` (scroll-in fade) and `header-elevate` are Tailwind `@utility` classes in `globals.css` — pure CSS scroll-driven animations, no JavaScript. The hero copy has no entrance fade: it is the phone LCP.
- **Radius:** `rounded-xl` (14px) cards · `rounded-[22px]` large panels · `rounded-full` buttons/pills
- **Breakpoints:** design at 390px first, then 768, then 1440

---

## 6. Component rules

### Buttons

| Variant | Classes |
|---|---|
| Primary | `bg-saffron text-on-saffron rounded-full px-6 py-3.5 font-bold` |
| Secondary | `bg-green text-on-green rounded-full px-6 py-3.5 font-bold` |
| Outline | `border border-line text-ink rounded-full px-6 py-3.5 font-bold` |
| On dark | `border border-cinema-line text-on-cinema rounded-full px-6 py-3.5 font-bold` |

Minimum tap target: **44px tall**. Non-negotiable on mobile.

Never write these classes by hand — use `components/ui/Button.tsx`:
`<Button variant="secondary">`, `<ButtonLink href="/courses">` for navigation,
or `getButtonClassName(variant)` for anything else that must look like a button.

### Cards

`bg-surface border border-line rounded-xl p-6` — use `<Card>` from `components/ui/Card.tsx`.

No shadows by default. Shadow marks one element as lifted above the rest — use it
for dropdowns and modals, not for every card.

### Locked vs unlocked lessons

This pattern repeats across the course detail page, player and mobile views.
Keep it identical everywhere.

| State | Icon | Icon container | Text |
|---|---|---|---|
| Free preview | play | `bg-saffron text-on-saffron` | `text-ink` + `text-saffron` label |
| Locked | lock | `bg-sand text-faint` | `text-muted` |
| Completed | check | `bg-green-soft text-green` | `text-ink` |
| Playing now | play | `bg-saffron text-on-saffron` | `text-ink font-bold` + left border |

---

## 7. Accessibility

- Body text contrast **4.5:1** minimum; large text 3:1
- Never use `saffron` as text on a light background — use `saffron-ink`
- Never use `white` text on `saffron` — use `on-saffron`
- Visible focus ring on every interactive element: `focus-visible:outline-2 focus-visible:outline-saffron`
- Respect `prefers-reduced-motion` for the hero animation
- Every image needs real `alt` text; decorative ones get `alt=""`

---

## 8. Checklist before any UI is merged

- [ ] Zero hex values in the component
- [ ] Zero `dark:` colour variants (tokens handle it)
- [ ] Checked in light **and** dark
- [ ] Checked at 390px
- [ ] Headings 26px+ use `font-display`, below use `font-body`
- [ ] Tap targets 44px+
- [ ] Focus states visible
