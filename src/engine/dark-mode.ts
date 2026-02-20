import type { ShadowGeneratorConfig, ShadowLayer, ShadowStep } from './types'
import { clamp, round } from './curves'
import { deriveDarkShadowColor, deriveDarkRingColor, parseOklch, toOklchAlpha } from './color'

/**
 * Transform light mode shadow layers into dark mode equivalents.
 *
 * Dark mode strategy (combined approach from Apple, Material, Radix):
 * 1. Amplify shadow opacity (2.5-4x) since dark surfaces absorb more
 * 2. Increase blur slightly for softer appearance
 * 3. Switch shadow color to near-black (achromatic)
 * 4. Add white border ring for edge definition
 * 5. Add subtle inner glow (top edge catch-light)
 * 6. Compute surface color for tonal elevation
 */
export function transformToDark(
  lightLayers: ShadowLayer[],
  lightBorderRing: ShadowLayer | null,
  config: ShadowGeneratorConfig,
  stepIndex: number,
): ShadowStep['dark'] {
  const multiplier = config.darkOpacityMultiplier
  const darkShadow = deriveDarkShadowColor()
  const darkRing = deriveDarkRingColor()

  // Transform each light layer to dark
  const darkLayers: ShadowLayer[] = lightLayers.map((layer, i) => {
    const isDominant = i === 0 // key light layer
    return {
      ...layer,
      blur: round(layer.blur * 1.15),
      opacity: round(
        clamp(
          layer.opacity * multiplier,
          0,
          isDominant ? 0.75 : 0.60,
        ),
        3,
      ),
      color: `${darkShadow.l.toFixed(3)} ${darkShadow.c.toFixed(4)} ${darkShadow.h.toFixed(1)}`,
    }
  })

  // Dark mode border ring (white, for edge definition)
  let borderRing: ShadowLayer | null = null
  if (config.darkBorderRing || lightBorderRing) {
    borderRing = {
      offsetX: 0,
      offsetY: 0,
      blur: 0,
      spread: 1,
      color: `${darkRing.l.toFixed(3)} ${darkRing.c.toFixed(4)} ${darkRing.h.toFixed(1)}`,
      opacity: 0.08,
    }
  }

  // Inner glow: subtle top-edge catch-light
  const innerGlow: ShadowLayer = {
    offsetX: 0,
    offsetY: 0.5,
    blur: 0,
    spread: 0,
    color: `${darkRing.l.toFixed(3)} ${darkRing.c.toFixed(4)} ${darkRing.h.toFixed(1)}`,
    opacity: 0.06,
    inset: true,
  }

  // Surface color: lighten base surface per step for tonal elevation
  const baseSurface = parseOklch(config.darkSurfaceBase)
  const surfaceL = clamp(baseSurface.l + (stepIndex + 1) * 0.025, 0, 0.4)
  const surfaceColor = `oklch(${surfaceL.toFixed(3)} ${baseSurface.c.toFixed(4)} ${baseSurface.h.toFixed(1)})`

  // Build dark CSS
  const parts: string[] = []

  // Inner glow first (inset)
  parts.push(
    `inset ${innerGlow.offsetX}px ${innerGlow.offsetY}px ${innerGlow.blur}px ${innerGlow.spread}px ${toOklchAlpha(darkRing, innerGlow.opacity)}`,
  )

  // Border ring
  if (borderRing) {
    parts.push(
      `${borderRing.offsetX}px ${borderRing.offsetY}px ${borderRing.blur}px ${borderRing.spread}px ${toOklchAlpha(darkRing, borderRing.opacity)}`,
    )
  }

  // Shadow layers
  for (const layer of darkLayers) {
    parts.push(
      `${layer.offsetX}px ${layer.offsetY}px ${layer.blur}px ${layer.spread}px ${toOklchAlpha(darkShadow, layer.opacity)}`,
    )
  }

  return {
    layers: darkLayers,
    borderRing,
    innerGlow,
    surfaceColor,
    css: parts.join(',\n    '),
  }
}
