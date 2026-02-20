import type { ShadowGeneratorConfig, ShadowLayer, ShadowStep, GeneratedScale } from './types'
import { powerCurve, inversePowerCurve, clamp, degToRad, round, mapRange } from './curves'
import { deriveShadowColor, toOklchString, toOklchAlpha } from './color'
import { transformToDark } from './dark-mode'

/**
 * Map designer-friendly intensity (0-1) to opacity range.
 */
function resolveOpacityRange(intensity: number): [number, number] {
  const minOpacity = mapRange(intensity, 0, 1, 0.03, 0.12)
  const maxOpacity = mapRange(intensity, 0, 1, 0.10, 0.35)
  return [minOpacity, maxOpacity]
}

/**
 * Map designer-friendly softness (0-1) to blur exponent and range.
 */
function resolveBlurParams(softness: number): { exponent: number; range: [number, number] } {
  return {
    exponent: mapRange(softness, 0, 1, 1.5, 3.0),
    range: [
      mapRange(softness, 0, 1, 1, 2),
      mapRange(softness, 0, 1, 24, 80),
    ],
  }
}

function layerToCSS(layer: ShadowLayer): string {
  const inset = layer.inset ? 'inset ' : ''
  const color = toOklchAlpha({ l: parseFloat(layer.color.split(' ')[0]) || 0, c: parseFloat(layer.color.split(' ')[1]) || 0, h: parseFloat(layer.color.split(' ')[2]) || 0 }, layer.opacity)
  return `${inset}${layer.offsetX}px ${layer.offsetY}px ${layer.blur}px ${layer.spread}px ${color}`
}

export function layerToCSSFromParsed(layer: ShadowLayer, shadowColor: { l: number; c: number; h: number }): string {
  const inset = layer.inset ? 'inset ' : ''
  const color = toOklchAlpha(shadowColor, layer.opacity)
  return `${inset}${layer.offsetX}px ${layer.offsetY}px ${layer.blur}px ${layer.spread}px ${color}`
}

/**
 * Core shadow generation: config -> complete shadow scale.
 */
export function generateShadowScale(config: ShadowGeneratorConfig): GeneratedScale {
  const shadowColor = deriveShadowColor(config.backgroundColor, config.colorMode)

  // Resolve designer controls to engine params
  const opacityRange = resolveOpacityRange(config.intensity)
  const blurParams = resolveBlurParams(config.softness)

  // Use resolved values, or advanced overrides if they differ from defaults
  const blurExp = config.blurExponent
  const offsetExp = config.offsetExponent
  const opacityExp = config.opacityExponent
  const spreadExp = config.spreadExponent
  const blurRange = config.blurRange
  const offsetRange = config.offsetRange
  const finalOpacityRange: [number, number] = config.opacityRange[0] === 0.07 && config.opacityRange[1] === 0.20
    ? opacityRange
    : config.opacityRange
  const spreadRange = config.spreadRange

  // Use softness-derived blur if user hasn't manually set blur params
  const _blurExp = blurRange[0] === 1 && blurRange[1] === 48 ? blurParams.exponent : blurExp
  const _blurRange: [number, number] = blurRange[0] === 1 && blurRange[1] === 48 ? blurParams.range : blurRange

  // Light angle -> offset direction
  const angleRad = degToRad(config.lightAngle)
  const dirX = -Math.cos(angleRad)
  const dirY = -Math.sin(angleRad)

  const steps: ShadowStep[] = []

  for (let i = 0; i < config.steps; i++) {
    const t = config.steps === 1 ? 0 : i / (config.steps - 1)

    // Key light shadow
    const keyBlur = round(powerCurve(t, _blurExp, _blurRange[0], _blurRange[1]))
    const keyOffsetMag = round(powerCurve(t, offsetExp, offsetRange[0], offsetRange[1]))
    const keyOffsetX = round(keyOffsetMag * dirX)
    const keyOffsetY = round(keyOffsetMag * dirY)
    const keyOpacity = round(inversePowerCurve(t, opacityExp, finalOpacityRange[0], finalOpacityRange[1]), 3)
    const keySpread = round(powerCurve(t, spreadExp, spreadRange[1], spreadRange[0]))

    const keyLayer: ShadowLayer = {
      offsetX: keyOffsetX,
      offsetY: keyOffsetY,
      blur: keyBlur,
      spread: keySpread,
      color: toOklchString(shadowColor),
      opacity: keyOpacity,
    }

    // Ambient light shadow
    const ambLayer: ShadowLayer = {
      offsetX: round(keyOffsetX * 0.4),
      offsetY: round(keyOffsetY * 0.4),
      blur: round(keyBlur * 2.5),
      spread: 0,
      color: toOklchString(shadowColor),
      opacity: round(keyOpacity * 0.5, 3),
    }

    const layers: ShadowLayer[] = [keyLayer, ambLayer]

    // Contact shadow (optional 3rd layer)
    if (config.layersPerStep === 3) {
      const conLayer: ShadowLayer = {
        offsetX: 0,
        offsetY: round(clamp(1 + t * 2, 1, 4)),
        blur: round(clamp(1 + t * 4, 1, 6)),
        spread: round(-t * 3),
        color: toOklchString(shadowColor),
        opacity: round(keyOpacity * 0.7 * (1 - t), 3),
      }
      layers.push(conLayer)
    }

    // Border ring
    let borderRing: ShadowLayer | null = null
    if (config.includeBorderRing) {
      borderRing = {
        offsetX: 0,
        offsetY: 0,
        blur: 0,
        spread: 1,
        color: toOklchString(shadowColor),
        opacity: 0.06,
      }
    }

    // Build light CSS
    const lightParts: string[] = []
    if (borderRing) {
      lightParts.push(layerToCSSFromParsed(borderRing, shadowColor))
    }
    for (const layer of layers) {
      lightParts.push(layerToCSSFromParsed(layer, shadowColor))
    }
    const lightCSS = lightParts.join(',\n    ')

    // Dark mode
    const dark = transformToDark(layers, borderRing, config, i)

    steps.push({
      index: i + 1,
      light: {
        layers,
        borderRing,
        css: lightCSS,
      },
      dark,
    })
  }

  return { config, steps }
}
