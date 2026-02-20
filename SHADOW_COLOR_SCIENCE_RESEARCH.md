# Shadow Color Science & Advanced Techniques Research

## Research Summary

This document covers the complete color science behind realistic, beautiful shadows on the web -- from the physics of why pure-black shadows look flat, through ambient light color theory, to concrete CSS implementations using modern color spaces (OKLCH, OKLAB), relative color syntax, and color-mix(). It includes specific values, formulas, and code for building the most advanced shadow system possible, covering light mode, dark mode, glassmorphism interactions, perceptual uniformity, and theme-adaptive shadow tokens.

---

## 1. Shadow Color Theory

### 1.1 Why Pure Black Shadows Look Flat and Unrealistic

In the physical world, shadows are not the absence of light -- they are regions receiving *less* light. A shadow is a darkened version of the surface it falls upon, influenced by ambient light bouncing around the environment. When we use `rgba(0, 0, 0, 0.5)` in CSS, two problems occur:

1. **Desaturation**: Layering black over a colored background does not merely darken it -- it *desaturates* it. The result looks muddy and lifeless, as if the color has been drained from the surface.

2. **Disconnection from environment**: Pure black shadows have no relationship to the ambient light or surface color. They float visually "on top of" the scene rather than belonging to it.

This is why a `box-shadow: 0 4px 12px rgba(0,0,0,0.15)` on a warm beige background creates an unpleasant cool-gray cast that feels alien to the design.

**The fundamental rule**: Shadows in nature are darkened, slightly desaturated versions of the surface they fall on, tinted by the color of ambient light in the environment.

### 1.2 How Real Shadows Have Color

Real-world shadows derive their color from multiple sources:

- **Surface color**: The shadow darkens the underlying surface, so the shadow inherits that surface's hue.
- **Ambient light**: Light bouncing from surrounding surfaces (walls, sky, nearby objects) fills shadows with reflected color. On a sunny day, shadows are tinted blue by skylight (the ambient source when direct sunlight is blocked).
- **Light source color**: Warm tungsten light creates shadows with a complementary cool cast; cool fluorescent light creates warmer shadows.
- **Atmospheric scattering**: Outdoor shadows are influenced by Rayleigh scattering, which is why outdoor shadows often have a blue-violet tint.

**The temperature rule from painting theory**: The relationship between light and shadow temperatures is relative, not absolute. Under warm light (sun, tungsten), shadows shift cooler (blue-violet). Under cool light (overcast sky, fluorescent), shadows shift warmer (amber-brown). This relationship is always about *relative* temperature contrast, not a fixed mapping.

### 1.3 How to Calculate Shadow Color from Background/Surface Color

There are several approaches, from simple to sophisticated:

#### Method 1: HSL Hue Matching (Simple)

Take the background color's hue, reduce saturation, and significantly lower lightness:

```css
/* Background: hsl(220, 100%, 80%) -- light blue */
/* Shadow:     hsl(220, 60%, 50%)  -- darkened, desaturated blue */

:root {
  --bg: hsl(220 100% 80%);
  --shadow-color: hsl(220 60% 25% / 0.3);
}
```

The formula:
- **Hue**: Keep the same (or shift 5-15 degrees toward blue/violet for outdoor feel)
- **Saturation**: Reduce by 30-50% of original
- **Lightness**: Reduce to 20-40% of original
- **Alpha**: 0.1-0.4 depending on elevation

#### Method 2: Relative Color Syntax (Modern CSS)

```css
:root {
  --bg: hsl(220 100% 80%);
  /* Derive shadow from background automatically */
  --shadow-color: hsl(from var(--bg) h calc(s * 0.6) calc(l * 0.3) / 0.25);
}
```

#### Method 3: OKLCH Relative Color (Most Perceptually Accurate)

```css
:root {
  --bg: oklch(0.85 0.08 250);
  /* Darken by reducing lightness, maintain chroma and hue */
  --shadow-color: oklch(from var(--bg) calc(l * 0.3) calc(c * 0.7) h / 0.2);
}
```

#### Method 4: color-mix() Approach

```css
:root {
  --bg: oklch(0.85 0.08 250);
  /* Mix background color with black in oklch space */
  --shadow-color: color-mix(in oklch, var(--bg) 30%, black);
}
```

### 1.4 Using HSL for Shadow Colors

HSL provides an intuitive mental model for shadow manipulation:

| Component   | Light Hitting Surface | Shadow on Surface          |
|-------------|----------------------|----------------------------|
| Hue (H)     | Original hue         | Same or shift +10-20 toward blue |
| Saturation (S) | Original saturation  | Reduce by 30-50%           |
| Lightness (L)  | Original lightness   | Reduce by 50-70%           |

**Caveat**: HSL has a perceptual uniformity problem. `hsl(60, 100%, 50%)` (yellow) appears far brighter than `hsl(240, 100%, 50%)` (blue) despite both having L=50%. This means shadow calculations in HSL will not produce consistent visual results across different hues. For cross-hue consistency, use OKLCH instead (see Section 6).

### 1.5 Shadow Color on Different Background Colors

#### Light Mode (Light Backgrounds)

On light backgrounds, shadows are subtle and rely primarily on reduced alpha:

```css
/* White/near-white backgrounds */
--shadow-color-light: hsl(220 30% 15% / 0.08);

/* Colored light backgrounds */
--shadow-color-light: hsl(from var(--surface) h calc(s * 0.5) 15% / 0.12);
```

Key: On light backgrounds, shadow color should be very dark but low opacity. The hue tinting is subtle but prevents the "dead gray" look.

#### Dark Mode (Dark Backgrounds)

Shadows behave fundamentally differently on dark backgrounds (see Section 3 for full treatment):

```css
/* Dark backgrounds -- shadows are nearly invisible */
/* Instead, use surface lightening for elevation */
--shadow-color-dark: hsl(220 50% 3% / 0.6);
```

---

## 2. Ambient Light and Environment

### 2.1 How Ambient Light Affects Shadow Appearance

In web design, "ambient light" translates to the overall color environment of the page. The shadow must harmonize with this environment. The key insight from classical painting:

**Every shadow contains color from two sources**:
1. The *complement* of the primary light source (form shadows)
2. The *color* of secondary/ambient light sources (reflected light in shadows)

For UI design, this means:
- A warm-toned UI (cream, tan, gold accents) should use warm-shifted shadows: push hue toward orange/brown, e.g., `hsl(30 40% 20% / 0.15)`
- A cool-toned UI (blue-gray, slate, ice-blue) should use cool-shifted shadows: push hue toward blue/indigo, e.g., `hsl(220 30% 15% / 0.12)`
- A neutral UI benefits from slightly warm shadows (~10 degree hue toward blue-gray) to mimic natural skylight

### 2.2 Warm vs Cool Shadow Tones

From painting color theory, applied to UI:

| Light Source Temperature | Shadow Temperature | UI Translation |
|-------------------------|-------------------|----------------|
| Warm (sun, tungsten)    | Cool (blue-violet)| Warm UI -> slightly blue shadows |
| Cool (overcast, fluorescent) | Warm (amber-brown) | Cool UI -> slightly warm shadows |
| Neutral                 | Slightly cool      | Default -> blue-gray shadows |

**Practical recommendation for most UIs**: Use a blue-gray shadow base (hue 210-230) as the default. This mimics natural skylight-filled shadows and works well on both warm and cool surfaces. Shift the hue 10-20 degrees toward the surface color for colored surfaces.

### 2.3 How Time of Day Affects Shadow Color

While less directly applicable to UI, this informs design of themed interfaces (morning/evening modes):

| Time of Day | Light Color          | Shadow Color           | UI Application |
|-------------|---------------------|------------------------|----------------|
| Dawn        | Warm pink-gold       | Cool blue-purple       | Morning theme: warm surfaces, cool shadows |
| Midday      | Neutral-warm white   | Cool blue (from sky)   | Default theme: neutral with blue shadows |
| Golden hour | Deep warm orange     | Rich blue-indigo       | Evening theme: warm surfaces, deep blue shadows |
| Night       | Cool blue moonlight  | Very dark warm-neutral | Dark mode: minimal shadows, surface elevation |

### 2.4 Environmental Reflection in Shadows

In real environments, shadows are never uniform -- they contain bounced light from nearby surfaces. In UI, we can simulate this with:

1. **Multi-layer shadows**: Inner layers tinted toward surface color, outer layers more neutral
2. **Gradient shadows**: Using multiple box-shadows with slightly different hues to simulate color bleeding

```css
/* Simulating environmental color in shadows */
.card {
  box-shadow:
    /* Close shadow -- tinted by surface (warm) */
    0 1px 2px hsl(30 40% 25% / 0.08),
    /* Mid shadow -- transitioning */
    0 4px 8px hsl(220 20% 20% / 0.06),
    /* Far shadow -- ambient (cool blue) */
    0 12px 24px hsl(220 40% 15% / 0.04);
}
```

---

## 3. Dark Mode Shadows

### 3.1 Why Traditional Shadows Don't Work on Dark Backgrounds

Traditional shadows (darkening below a surface) fail on dark backgrounds for a simple physical reason: you cannot meaningfully darken something that is already near-black. A `box-shadow` with `rgba(0,0,0,0.3)` on a `#1a1a1a` background produces virtually no visible contrast. Even increasing opacity to 0.8+ creates a harsh, unnatural void rather than a gentle depth cue.

The fundamental problem: **In the real world, dark environments rely on light sources and highlights to convey depth, not shadows.** A dark room has pools of light, reflections, and highlights -- not deeper pools of darkness.

### 3.2 Techniques for Dark Mode Shadows

#### Technique 1: Surface Color Lightening (Material Design Approach)

Instead of shadows going *down* in lightness, elevated surfaces go *up*:

```css
/* Dark mode elevation through surface lightening */
:root[data-theme="dark"] {
  --surface-0: hsl(220 15% 10%);   /* Base: lowest */
  --surface-1: hsl(220 15% 13%);   /* Cards */
  --surface-2: hsl(220 15% 16%);   /* Raised cards */
  --surface-3: hsl(220 15% 19%);   /* Modals */
  --surface-4: hsl(220 15% 22%);   /* Popovers */
  --surface-5: hsl(220 15% 25%);   /* Top-level dialogs */
}
```

#### Technique 2: Subtle Glows / Light Halos

A very subtle light glow around elevated elements can suggest depth:

```css
.card-dark {
  box-shadow:
    0 0 0 1px hsl(220 20% 25% / 0.5),           /* Subtle border */
    0 2px 8px hsl(220 50% 5% / 0.6),             /* Tight dark shadow */
    0 0 20px hsl(220 30% 50% / 0.04);            /* Very subtle glow */
}
```

#### Technique 3: Lighter Borders / Edge Highlights

Apple's approach -- using a 1px lighter border to define edges:

```css
.card-dark-apple {
  background: hsl(220 10% 14%);
  border: 1px solid hsl(220 10% 22%);
  /* Optional: inner glow for top edge */
  box-shadow: inset 0 1px 0 hsl(220 10% 28% / 0.5);
}
```

#### Technique 4: Combined Approach (Recommended)

```css
.elevated-dark {
  background: var(--surface-2);
  border: 1px solid hsl(var(--shadow-hue) 10% 20% / 0.6);
  box-shadow:
    /* Inner highlight -- top edge catch-light */
    inset 0 1px 0 0 hsl(0 0% 100% / 0.04),
    /* Tight key shadow -- still visible in dark */
    0 1px 2px hsl(0 0% 0% / 0.4),
    /* Ambient shadow */
    0 4px 12px hsl(0 0% 0% / 0.3);
}
```

### 3.3 Apple's Approach to Dark Mode Shadows

Apple's HIG (Human Interface Guidelines) uses a distinctive approach:

1. **No traditional shadows in dark mode**: Apple explicitly states that shadows cannot convey the same message on dark backgrounds.
2. **Surface fill differentiation**: Elevated views use lighter background colors (system fills that automatically adapt).
3. **Vibrancy and materials**: Apple uses translucent materials (blurs) that adapt to content behind them, providing depth without shadows.
4. **Subtle borders**: 1px borders with slightly lighter colors (hairlines) define edges of elevated content.
5. **Semantic colors**: `systemBackground`, `secondarySystemBackground`, `tertiarySystemBackground` automatically lighten with elevation in dark mode.

The Apple philosophy: **Depth in dark mode comes from luminance hierarchy (lighter = closer) rather than shadow casting.**

### 3.4 Material Design Dark Mode Elevation

#### Material Design 2: Elevation Overlays

MD2 uses semi-transparent white overlays on `#121212` base surface:

| Elevation | Overlay Opacity | Resulting Surface |
|-----------|----------------|-------------------|
| 0dp       | 0%             | #121212           |
| 1dp       | 5%             | ~#1e1e1e          |
| 2dp       | 7%             | ~#222222          |
| 3dp       | 8%             | ~#242424          |
| 4dp       | 9%             | ~#262626          |
| 6dp       | 11%            | ~#2c2c2c          |
| 8dp       | 12%            | ~#2e2e2e          |
| 12dp      | 14%            | ~#333333          |
| 16dp      | 15%            | ~#353535          |
| 24dp      | 16%            | ~#383838          |

**The overlay opacity formula**:

```
opacity = (4.5 * ln(elevation + 1) + 2) / 100
```

This logarithmic curve means:
- Low elevations (1-4dp) have clearly distinguishable steps
- High elevations (12-24dp) compress together (diminishing returns)
- This matches human perception: we notice small differences at low elevations but not at high ones

#### Material Design 3: Tonal Surface Colors

MD3 replaced white overlays with primary-color-tinted overlays:

- The overlay color comes from the **primary color** slot (not white)
- Higher elevation = more prominent tonal tint from primary
- This creates a more branded, warmer feel in dark mode
- Surfaces become both lighter AND more colorful at higher elevations

```css
/* MD3-style tonal elevation in CSS */
:root[data-theme="dark"] {
  --primary: oklch(0.7 0.15 250);
  --surface: oklch(0.15 0.02 250);

  --surface-1: color-mix(in oklch, var(--surface) 95%, var(--primary));
  --surface-2: color-mix(in oklch, var(--surface) 92%, var(--primary));
  --surface-3: color-mix(in oklch, var(--surface) 88%, var(--primary));
  --surface-4: color-mix(in oklch, var(--surface) 84%, var(--primary));
  --surface-5: color-mix(in oklch, var(--surface) 78%, var(--primary));
}
```

---

## 4. Shadow and Transparency

### 4.1 How Background Affects Shadow Perception

Shadow perception is fundamentally relative -- the same shadow looks different on different backgrounds:

- On **white** backgrounds: Shadows appear gentle, natural. Low opacity (0.05-0.15) is sufficient.
- On **colored** backgrounds: Black shadows desaturate the color, creating an unpleasant muddy appearance. Use hue-matched shadows.
- On **dark** backgrounds: Shadows are barely perceptible. Higher opacity (0.5-0.8) needed, but diminishing returns.
- On **transparent/semi-transparent** backgrounds: Shadows create complex interactions with backdrop content.

### 4.2 Alpha Compositing with Shadows

CSS `box-shadow` uses source-over alpha compositing. The rendered shadow color is:

```
result = shadow_color * shadow_alpha + background_color * (1 - shadow_alpha)
```

This means:
- `hsl(0 0% 0% / 0.1)` on a white background produces `rgb(230, 230, 230)` -- a light gray
- The same shadow on `hsl(220 80% 60%)` produces a desaturated, darker version of that blue
- The same shadow on `hsl(40 90% 70%)` produces a desaturated, darker version of that warm tone

**This is why hue-matched shadows matter**: When you use `hsl(220 40% 20% / 0.15)` instead of `hsl(0 0% 0% / 0.15)` on a blue background, the composited result retains saturation instead of losing it.

### 4.3 How Glass/Frosted Glass Effects Interact with Shadows

Glassmorphism creates unique shadow challenges:

1. **The element itself is semi-transparent**, so shadows behind it partially show through
2. **backdrop-filter: blur()** does not affect box-shadow -- shadows render in the normal compositing order
3. **Layering order**: box-shadow renders *behind* the element background, which is then blurred by backdrop-filter applied to it

**Recommended glassmorphism + shadow pattern**:

```css
.glass-card {
  background: hsl(0 0% 100% / 0.1);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid hsl(0 0% 100% / 0.15);

  /* Shadow should be more opaque to be visible behind blurred glass */
  box-shadow:
    0 4px 16px hsl(220 40% 10% / 0.25),
    0 12px 40px hsl(220 30% 5% / 0.15);

  /* Inner highlight for glass edge catch-light */
  /* Use a pseudo-element or inset shadow */
  box-shadow:
    inset 0 1px 0 hsl(0 0% 100% / 0.1),
    0 4px 16px hsl(220 40% 10% / 0.25),
    0 12px 40px hsl(220 30% 5% / 0.15);
}
```

### 4.4 Backdrop-filter and Shadow Combinations

**Critical rendering behavior**: `backdrop-filter` applies to everything behind the element, but `box-shadow` is part of the element's rendering layer. This means:

- `box-shadow` is NOT affected by the element's own `backdrop-filter`
- `box-shadow` IS visible behind the element and CAN be blurred by a parent's `backdrop-filter`
- `filter: drop-shadow()` behaves differently -- it creates a shadow that conforms to the alpha channel of the element

**Important blur radius note**: The `blur()` parameter in `filter: drop-shadow()` is a standard deviation value, meaning it is HALF the visual effect of the same value in `box-shadow`. So `filter: drop-shadow(0 0 30px #333)` produces twice the blur of `box-shadow: 0 0 30px #333`.

**Performance warning**: `backdrop-filter` triggers GPU compositing. On lower-end devices, combining heavy blur values (20px+) with complex layered shadows can cause jank. Limit glass effects to key UI elements and prefer blur values of 8-15px.

```css
/* Optimal glassmorphism shadow stack */
.glass-elevated {
  /* Glass effect */
  background: oklch(1 0 0 / 0.08);
  backdrop-filter: blur(10px) saturate(1.2);

  /* Edge definition -- critical in glass elements */
  border: 1px solid oklch(1 0 0 / 0.12);

  /* Shadow -- needs to be assertive to be visible through blur */
  box-shadow:
    0 1px 3px oklch(0 0 0 / 0.08),
    0 8px 24px oklch(0 0 0 / 0.12);

  /* Top edge catch-light */
  border-top-color: oklch(1 0 0 / 0.2);
}
```

---

## 5. Advanced CSS Techniques for Shadow Color

### 5.1 Using CSS Custom Properties for Dynamic Shadow Colors

The foundation of an advanced shadow system is a set of well-structured custom properties:

```css
:root {
  /* Base shadow parameters -- tune these per theme */
  --shadow-hue: 220;
  --shadow-saturation: 30%;
  --shadow-lightness: 15%;
  --shadow-strength: 0.1;

  /* Derived shadow color (used in all box-shadows) */
  --shadow-color: hsl(
    var(--shadow-hue)
    var(--shadow-saturation)
    var(--shadow-lightness)
  );
}

/* Theme switch only changes the parameters */
[data-theme="dark"] {
  --shadow-hue: 220;
  --shadow-saturation: 50%;
  --shadow-lightness: 3%;
  --shadow-strength: 0.6;
}

[data-theme="warm"] {
  --shadow-hue: 30;
  --shadow-saturation: 40%;
  --shadow-lightness: 20%;
  --shadow-strength: 0.08;
}

/* Shadow utilities use calc() with the strength */
.shadow-sm {
  box-shadow:
    0 1px 2px hsl(var(--shadow-hue) var(--shadow-saturation) var(--shadow-lightness)
      / calc(var(--shadow-strength) + 0.02)),
    0 2px 4px hsl(var(--shadow-hue) var(--shadow-saturation) var(--shadow-lightness)
      / var(--shadow-strength));
}

.shadow-md {
  box-shadow:
    0 2px 4px hsl(var(--shadow-hue) var(--shadow-saturation) var(--shadow-lightness)
      / calc(var(--shadow-strength) + 0.03)),
    0 4px 8px hsl(var(--shadow-hue) var(--shadow-saturation) var(--shadow-lightness)
      / calc(var(--shadow-strength) + 0.01)),
    0 8px 16px hsl(var(--shadow-hue) var(--shadow-saturation) var(--shadow-lightness)
      / var(--shadow-strength));
}

.shadow-lg {
  box-shadow:
    0 2px 4px hsl(var(--shadow-hue) var(--shadow-saturation) var(--shadow-lightness)
      / calc(var(--shadow-strength) + 0.04)),
    0 8px 16px hsl(var(--shadow-hue) var(--shadow-saturation) var(--shadow-lightness)
      / calc(var(--shadow-strength) + 0.02)),
    0 16px 32px hsl(var(--shadow-hue) var(--shadow-saturation) var(--shadow-lightness)
      / calc(var(--shadow-strength) + 0.01)),
    0 32px 64px hsl(var(--shadow-hue) var(--shadow-saturation) var(--shadow-lightness)
      / var(--shadow-strength));
}
```

### 5.2 Calculating Shadow Colors with CSS color-mix()

`color-mix()` is Baseline Widely Available and provides a clean way to derive shadow colors:

```css
:root {
  --surface: oklch(0.97 0.01 250);
  --primary: oklch(0.55 0.15 250);

  /* Shadow color: mix surface with black for a surface-aware shadow */
  --shadow-color: color-mix(in oklch, var(--surface) 25%, black);

  /* Tinted shadow: incorporate primary color */
  --shadow-tinted: color-mix(in oklch,
    color-mix(in oklch, var(--surface) 30%, black) 85%,
    var(--primary)
  );
}

/* Elevation levels using color-mix for opacity variations */
.shadow-1 { box-shadow: 0 1px 3px color-mix(in oklch, var(--shadow-color), transparent 70%); }
.shadow-2 { box-shadow: 0 2px 8px color-mix(in oklch, var(--shadow-color), transparent 55%); }
.shadow-3 { box-shadow: 0 4px 16px color-mix(in oklch, var(--shadow-color), transparent 40%); }
.shadow-4 { box-shadow: 0 8px 32px color-mix(in oklch, var(--shadow-color), transparent 25%); }
```

**Why color-mix() in oklch?** Mixing in oklch prevents the "graying out" that happens when mixing in srgb. The chroma (color richness) is maintained throughout the transition, producing shadows that feel vibrant rather than muddy.

### 5.3 Using Relative Color Syntax for Shadow Colors

Relative color syntax is the most powerful tool for deriving shadow colors from any base color:

```css
:root {
  --bg: oklch(0.92 0.04 250);
}

/* Darken by reducing lightness */
.shadow-from-bg {
  --shadow: oklch(from var(--bg) calc(l * 0.3) calc(c * 0.7) h / 0.2);
  box-shadow: 0 4px 12px var(--shadow);
}

/* Per-component colored shadows */
.card {
  --card-bg: oklch(0.95 0.06 150);  /* Light green card */
  --card-shadow: oklch(from var(--card-bg) calc(l * 0.25) calc(c * 0.5) h / 0.15);
  background: var(--card-bg);
  box-shadow: 0 4px 16px var(--card-shadow);
}

.alert {
  --alert-bg: oklch(0.92 0.1 30);  /* Light red alert */
  --alert-shadow: oklch(from var(--alert-bg) calc(l * 0.25) calc(c * 0.5) h / 0.15);
  background: var(--alert-bg);
  box-shadow: 0 4px 16px var(--alert-shadow);
}
```

**The formula applied to oklch channels**:
- **L (Lightness)**: Multiply by 0.2-0.4 for shadow (make it significantly darker)
- **C (Chroma)**: Multiply by 0.5-0.8 (slightly desaturate, but not fully)
- **H (Hue)**: Keep the same, or add 10-20 degrees toward blue for natural outdoor feel
- **Alpha**: 0.1-0.3 for subtle shadows; 0.3-0.6 for dark mode

**Adapting shadow to an element's own background color dynamically**:

```css
/* Any element can generate its own shadow from its background */
.auto-shadow {
  --bg: oklch(0.9 0.05 200);
  background: var(--bg);
  box-shadow:
    0 1px 2px oklch(from var(--bg) calc(l * 0.15) c h / 0.1),
    0 4px 8px oklch(from var(--bg) calc(l * 0.1) calc(c * 0.8) h / 0.08),
    0 12px 24px oklch(from var(--bg) calc(l * 0.05) calc(c * 0.6) h / 0.06);
}
```

### 5.4 Adapting Shadow Color to Theme/Context

#### The Complete Adaptive Shadow System

```css
:root {
  /* Define these once, override per theme */
  --surface-shadow: 220 30% 15%;    /* HSL components without function */
  --shadow-strength: 0.08;
  color-scheme: light dark;
}

/* Light theme */
@media (prefers-color-scheme: light) {
  :root {
    --surface-shadow: 220 10% 20%;
    --shadow-strength: 0.02;
  }
}

/* Dark theme */
@media (prefers-color-scheme: dark) {
  :root {
    --surface-shadow: 220 50% 3%;
    --shadow-strength: 0.8;
  }
}

/* Dim theme (for reduced eye strain) */
[data-theme="dim"] {
  --surface-shadow: 220 30% 13%;
  --shadow-strength: 0.2;
}

/* The shadow utility adapts automatically */
.shadow {
  box-shadow:
    0 2.8px 2.2px hsl(var(--surface-shadow) / calc(var(--shadow-strength) + .03)),
    0 6.7px 5.3px hsl(var(--surface-shadow) / calc(var(--shadow-strength) + .01)),
    0 12.5px 10px hsl(var(--surface-shadow) / calc(var(--shadow-strength) + .02)),
    0 22.3px 17.9px hsl(var(--surface-shadow) / calc(var(--shadow-strength) + .02)),
    0 41.8px 33.4px hsl(var(--surface-shadow) / calc(var(--shadow-strength) + .03)),
    0 100px 80px hsl(var(--surface-shadow) / var(--shadow-strength));
}
```

This pattern (from web.dev's color scheme guide by Adam Argyle) is notable because:
- **Light theme**: `--shadow-strength: 0.02` -- shadows are barely there (clean, bright feel)
- **Dark theme**: `--shadow-strength: 0.8` -- shadows are very strong to be visible on dark surfaces
- **Dark theme saturation**: Increased to 50% to maintain color richness against dark backgrounds
- **Dark theme lightness**: Reduced to 3% for near-black shadow color
- The calc() offsets (+.01 to +.03) create slight variation between shadow layers, preventing the flat look of uniform opacity

---

## 6. Perceptual Uniformity in Shadow Scales

### 6.1 How to Create Perceptually Even Shadow Steps

Human perception of depth follows logarithmic/power curves, not linear ones. A shadow system with linearly increasing blur and offset values will appear to have large jumps at lower elevations and imperceptible differences at higher elevations.

**The Weber-Fechner Law**: Perceived intensity is proportional to the logarithm of stimulus intensity. Applied to shadows:

```
perceived_elevation ~ log(shadow_blur) ~ log(shadow_offset)
```

This means to create **perceptually even** elevation steps, the physical shadow parameters should increase **exponentially**:

```
shadow_blur[n] = base_blur * multiplier^n
shadow_offset[n] = base_offset * multiplier^n
shadow_opacity[n] = base_opacity * decay^n
```

#### Recommended multiplier: 2x (doubling)

```css
/* Perceptually uniform shadow scale (2x progression) */
:root {
  /* Level 1 */ --shadow-1: 0 0.5px 1px, 0 1px 2px;
  /* Level 2 */ --shadow-2: 0 1px 2px, 0 2px 4px;
  /* Level 3 */ --shadow-3: 0 2px 4px, 0 4px 8px;
  /* Level 4 */ --shadow-4: 0 4px 8px, 0 8px 16px;
  /* Level 5 */ --shadow-5: 0 8px 16px, 0 16px 32px;
  /* Level 6 */ --shadow-6: 0 16px 32px, 0 32px 64px;
}
```

Each step doubles the previous, creating uniform *perceived* jumps in elevation.

### 6.2 Using Perceptual Color Spaces (OKLCH, OKLAB) for Shadow Opacity

The critical advantage of OKLCH for shadows:

**HSL Lightness Problem**: In HSL, L=50% yellow appears far brighter than L=50% blue. This means a shadow system using HSL will produce inconsistent shadow intensity across different hue backgrounds. A card with a yellow background and a card with a blue background, given the same HSL-based shadow formula, will appear to have different elevation levels.

**OKLCH Solution**: OKLCH's lightness channel is perceptually uniform. L=0.5 in OKLCH produces the same perceived brightness regardless of hue. This makes shadow calculations consistent across all surface colors.

```css
/* OKLCH-based shadow system: consistent across all hues */

/* These shadows look equally intense on ANY colored background */
.shadow-uniform-1 {
  box-shadow: 0 1px 3px oklch(0.15 0.01 var(--surface-hue) / 0.12);
}
.shadow-uniform-2 {
  box-shadow: 0 2px 8px oklch(0.10 0.02 var(--surface-hue) / 0.10);
}
.shadow-uniform-3 {
  box-shadow: 0 4px 16px oklch(0.07 0.02 var(--surface-hue) / 0.08);
}
.shadow-uniform-4 {
  box-shadow: 0 8px 32px oklch(0.04 0.03 var(--surface-hue) / 0.06);
}
```

**Using relative color syntax with OKLCH for derived shadows**:

```css
/* Derive shadow from any surface color with perceptual consistency */
.surface {
  --bg: oklch(0.92 0.04 var(--hue));
  background: var(--bg);

  /* Same formula, perceptually identical result regardless of hue */
  box-shadow:
    0 1px 3px oklch(from var(--bg) calc(l * 0.2) calc(c * 0.5) h / 0.1),
    0 4px 12px oklch(from var(--bg) calc(l * 0.1) calc(c * 0.3) h / 0.08);
}
```

### 6.3 Non-Linear Scaling for Natural-Feeling Elevation Steps

#### The Fluent 2 Approach: Luminosity-Adjusted Shadows

Microsoft's Fluent 2 design system uses the **relative luminosity equation** to adjust shadow opacity based on the perceived brightness of the surface:

**Luminosity calculation (Rec. 709)**:
```
L = 0.2126 * R + 0.7152 * G + 0.0722 * B
```

Where R, G, B are linearized (gamma-decoded) values in range [0, 1].

**Shadow opacity adjustment**:
```
Shadow Layer 1 opacity = Round(42 - 0.116 * luminosity)
Shadow Layer 2 opacity = Round(34 - 0.09 * luminosity)
```

Where luminosity is the calculated L value scaled to 0-255 range. This ensures that:
- Dark surfaces get higher-opacity shadows (more visible against dark)
- Light surfaces get lower-opacity shadows (subtle, natural)
- Brand-colored surfaces get appropriately balanced shadows

#### The Material Design Approach: Logarithmic Overlay

Material Design's dark theme overlay formula:

```
overlay_opacity = (4.5 * ln(elevation_dp + 1) + 2) / 100
```

This produces a logarithmic curve that maps well to perception:

| Elevation (dp) | Overlay Opacity |
|----------------|----------------|
| 0              | 2.0%           |
| 1              | 5.1%           |
| 2              | 7.0%           |
| 3              | 8.2%           |
| 4              | 9.2%           |
| 6              | 10.8%          |
| 8              | 11.9%          |
| 12             | 13.6%          |
| 16             | 14.7%          |
| 24             | 16.5%          |

#### Building a Complete Non-Linear Shadow Scale

Combining all insights into one comprehensive system:

```css
:root {
  /*
   * Shadow scale using 2x geometric progression for blur/offset
   * with inverse power curve for opacity (higher elevation = lower opacity)
   *
   * Opacity formula: base_opacity * (1 / (1 + 0.15 * level))
   * Blur formula: base_blur * 2^level
   * Y-offset formula: base_y * 2^level (vertical always ~2x horizontal)
   */

  --shadow-color: oklch(0.15 0.02 var(--shadow-hue, 250));

  /* Level 0: Resting / no elevation */
  --elevation-0: none;

  /* Level 1: Subtle raise (cards, list items) */
  --elevation-1:
    0 0.5px 1px oklch(0.15 0.02 var(--shadow-hue, 250) / 0.11),
    0 1px 2px oklch(0.15 0.02 var(--shadow-hue, 250) / 0.08);

  /* Level 2: Moderate raise (hovering cards, FABs) */
  --elevation-2:
    0 1px 2px oklch(0.15 0.02 var(--shadow-hue, 250) / 0.10),
    0 2px 4px oklch(0.15 0.02 var(--shadow-hue, 250) / 0.07),
    0 4px 8px oklch(0.15 0.02 var(--shadow-hue, 250) / 0.05);

  /* Level 3: High raise (dropdowns, tooltips) */
  --elevation-3:
    0 1px 3px oklch(0.15 0.02 var(--shadow-hue, 250) / 0.09),
    0 4px 8px oklch(0.15 0.02 var(--shadow-hue, 250) / 0.06),
    0 8px 16px oklch(0.15 0.02 var(--shadow-hue, 250) / 0.04),
    0 16px 32px oklch(0.15 0.02 var(--shadow-hue, 250) / 0.03);

  /* Level 4: Maximum raise (modals, dialogs) */
  --elevation-4:
    0 2px 4px oklch(0.15 0.02 var(--shadow-hue, 250) / 0.08),
    0 4px 8px oklch(0.15 0.02 var(--shadow-hue, 250) / 0.06),
    0 8px 16px oklch(0.15 0.02 var(--shadow-hue, 250) / 0.04),
    0 16px 32px oklch(0.15 0.02 var(--shadow-hue, 250) / 0.03),
    0 32px 64px oklch(0.15 0.02 var(--shadow-hue, 250) / 0.02);
}

/* Dark mode: swap to surface lightening + stronger shadows */
[data-theme="dark"] {
  --elevation-1:
    0 0.5px 1px oklch(0 0 0 / 0.35),
    0 1px 3px oklch(0 0 0 / 0.25);

  --elevation-2:
    0 1px 2px oklch(0 0 0 / 0.40),
    0 2px 6px oklch(0 0 0 / 0.30),
    0 4px 12px oklch(0 0 0 / 0.20);

  --elevation-3:
    0 1px 3px oklch(0 0 0 / 0.45),
    0 4px 12px oklch(0 0 0 / 0.30),
    0 8px 24px oklch(0 0 0 / 0.20),
    0 16px 48px oklch(0 0 0 / 0.15);

  --elevation-4:
    0 2px 4px oklch(0 0 0 / 0.50),
    0 4px 12px oklch(0 0 0 / 0.35),
    0 8px 24px oklch(0 0 0 / 0.25),
    0 16px 48px oklch(0 0 0 / 0.18),
    0 32px 80px oklch(0 0 0 / 0.12);
}

/* Usage */
.card { box-shadow: var(--elevation-1); }
.card:hover { box-shadow: var(--elevation-2); }
.dropdown { box-shadow: var(--elevation-3); }
.modal { box-shadow: var(--elevation-4); }
```

---

## 7. Complete Reference: Shadow Parameter Relationships

### 7.1 Physical Light Model for CSS Shadows

A realistic shadow system simulates two light sources (following Material Design's model):

1. **Key light**: Directional, from above (slightly left or right). Creates offset shadows with clear edges.
2. **Ambient light**: Omnidirectional, fills in around edges. Creates soft, spread-out shadows with no directional offset.

```css
/* Key light + ambient light shadow model */
.element {
  box-shadow:
    /* Key light shadow: directional, sharper */
    var(--key-x) var(--key-y) var(--key-blur) var(--shadow-color-key),
    /* Ambient shadow: omnidirectional, softer */
    0 0 var(--ambient-blur) var(--shadow-color-ambient);
}
```

### 7.2 Layered Shadow Technique (Josh Comeau Method)

Instead of one shadow per light source, layer 3-6 shadows with geometrically increasing parameters:

```css
/*
 * Each layer doubles the offset and blur of the previous one.
 * Opacity stays roughly constant per layer (each layer contributes equally).
 * The cumulative effect is a smooth, realistic gradient from sharp near-shadow
 * to soft far-shadow.
 */
.realistic-shadow {
  box-shadow:
    0    0.5px  0.6px  hsl(var(--shadow-color) / 0.36),
    0    1.7px  1.9px  hsl(var(--shadow-color) / 0.26),
    0    4px    4.5px  hsl(var(--shadow-color) / 0.18),
    0    13px   15px   hsl(var(--shadow-color) / 0.13);
}
```

### 7.3 Shadow Properties at Each Elevation Level

| Property         | Low (1-2dp)       | Medium (4-8dp)    | High (12-24dp)    |
|-----------------|-------------------|-------------------|-------------------|
| Y-Offset        | 1-2px             | 4-8px             | 12-24px           |
| X-Offset        | 0-1px             | 0-2px             | 0-4px             |
| Blur Radius     | 2-4px             | 8-16px            | 24-64px           |
| Spread          | 0 or negative     | 0                 | 0 or slight positive |
| Opacity (light) | 0.08-0.15         | 0.06-0.10         | 0.04-0.08        |
| Opacity (dark)  | 0.30-0.45         | 0.25-0.35         | 0.15-0.25        |
| Layers          | 2                 | 3                 | 4-5               |

### 7.4 Quick Reference Formulas

```
SHADOW COLOR FROM BACKGROUND (OKLCH):
  shadow = oklch(from bg calc(l * 0.25) calc(c * 0.6) h / alpha)

DARK MODE OVERLAY (Material):
  overlay_opacity = (4.5 * ln(dp + 1) + 2) / 100

LUMINOSITY-ADJUSTED OPACITY (Fluent):
  L = 0.2126*R + 0.7152*G + 0.0722*B
  shadow1_opacity = round(42 - 0.116 * L_255)
  shadow2_opacity = round(34 - 0.09 * L_255)

PERCEPTUAL SHADOW STEP (geometric):
  blur[n] = base * 2^n
  offset[n] = base * 2^n
  opacity[n] = base * (1 / (1 + k*n))  where k ~ 0.15-0.25

HSL SHADOW FROM SURFACE:
  shadow_h = surface_h (or +10 toward blue)
  shadow_s = surface_s * 0.5-0.7
  shadow_l = surface_l * 0.2-0.4
  shadow_a = 0.08-0.20 (light) or 0.40-0.80 (dark)
```

---

## Sources

- [Designing Beautiful Shadows in CSS -- Josh W. Comeau](https://www.joshwcomeau.com/css/designing-shadows/)
- [Shadow Palette Generator -- Josh W. Comeau](https://www.joshwcomeau.com/css/introducing-shadow-palette-generator/)
- [Don't Use Black for Shadows -- CSS-Tricks](https://css-tricks.com/dont-use-black-for-shadows/)
- [CSS Relative Colors -- Ahmad Shadeed](https://ishadeed.com/article/css-relative-colors/)
- [Building a Color Scheme -- web.dev (Adam Argyle)](https://web.dev/articles/building/a-color-scheme)
- [Elevation -- Fluent 2 Design System](https://fluent2.microsoft.design/elevation)
- [Elevation -- Material Design 3](https://m3.material.io/styles/elevation/applying-elevation)
- [Tone-Based Surface Colors -- Material Design 3](https://m3.material.io/blog/tone-based-surface-color-m3)
- [Material Design Dark Theme -- Android Docs](https://github.com/material-components/material-components-android/blob/master/docs/theming/Dark.md)
- [Dark Theme with MDC -- Chris Banes (Android Developers)](https://medium.com/androiddevelopers/dark-theme-with-mdc-4c6fc357d956)
- [OKLCH in CSS: Why We Moved from RGB and HSL -- Evil Martians](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl)
- [oklch() -- MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/oklch)
- [CSS Relative Color Syntax -- Chrome for Developers](https://developer.chrome.com/blog/css-relative-color-syntax)
- [color-mix() -- MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/color-mix)
- [Darken or Lighten with CSS color-mix() and oklch()](https://urre.me/writing/darken-or-lighten-with-css)
- [Dark Mode -- Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/dark-mode)
- [Implementing Dark Mode on iOS -- WWDC19](https://developer.apple.com/videos/play/wwdc2019/214/)
- [Color Theory Part 9: The Anatomy of Shadows -- Muddy Colors](https://www.muddycolors.com/2022/07/color-theory-part-9-the-anatomy-of-shadows/)
- [Understanding Color Temperature -- Gamblin Artists Colors](https://gamblincolors.com/understanding-color-temperature/)
- [oklch() retains perceived lightness -- Stefan Judis](https://www.stefanjudis.com/today-i-learned/oklch-perceived-lightness/)
- [Perceptually Uniform Color Spaces -- Programming Design Systems](https://programmingdesignsystems.com/color/perceptually-uniform-color-spaces/)
- [Elevation Design Patterns -- Design Systems Surf](https://designsystems.surf/articles/depth-with-purpose-how-elevation-adds-realism-and-hierarchy)
- [Creating Colorful Smart Shadows -- CSS-Tricks](https://css-tricks.com/creating-colorful-smart-shadows/)
- [Next-Level Frosted Glass with backdrop-filter -- Josh W. Comeau](https://www.joshwcomeau.com/css/backdrop-filter/)
- [Breaking Down CSS Box Shadow vs Drop Shadow -- CSS-Tricks](https://css-tricks.com/breaking-css-box-shadow-vs-drop-shadow/)
- [Open Props -- Sub-Atomic Styles](https://open-props.style/)
