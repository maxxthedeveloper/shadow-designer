export interface OklchColor {
  l: number  // 0-1
  c: number  // 0-0.4
  h: number  // 0-360
}

const OKLCH_RE = /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)/

export function parseOklch(str: string): OklchColor {
  const match = str.match(OKLCH_RE)
  if (!match) return { l: 0.25, c: 0.015, h: 250 }
  return {
    l: parseFloat(match[1]),
    c: parseFloat(match[2]),
    h: parseFloat(match[3]),
  }
}

export function toOklchString(color: OklchColor): string {
  return `oklch(${color.l.toFixed(3)} ${color.c.toFixed(4)} ${color.h.toFixed(1)})`
}

export function toOklchAlpha(color: OklchColor, opacity: number): string {
  return `oklch(${color.l.toFixed(3)} ${color.c.toFixed(4)} ${color.h.toFixed(1)} / ${opacity.toFixed(3)})`
}

/**
 * Derive shadow color from background color.
 *
 * Physics: shadows are darkened, desaturated versions of the surface,
 * tinted by ambient light. For neutral/white surfaces, we inject a
 * cool blue bias (hue 250) to mimic natural skylight in shadows.
 */
export function deriveShadowColor(
  backgroundColor: string,
  colorMode: 'tinted' | 'achromatic',
): OklchColor {
  if (colorMode === 'achromatic') {
    return { l: 0, c: 0, h: 0 }
  }

  const bg = parseOklch(backgroundColor)

  const shadow: OklchColor = {
    l: bg.l * 0.30,
    c: bg.c * 0.60,
    h: bg.h,
  }

  // Near-white/gray: inject cool blue bias
  if (bg.c < 0.01) {
    shadow.c = 0.015
    shadow.h = 250
  }

  return shadow
}

/**
 * Derive dark mode shadow color.
 * Dark mode shadows are near-black with minimal tinting.
 */
export function deriveDarkShadowColor(): OklchColor {
  return { l: 0, c: 0, h: 0 }
}

/**
 * Derive dark mode border ring color (white with low opacity).
 */
export function deriveDarkRingColor(): OklchColor {
  return { l: 1.0, c: 0, h: 0 }
}
