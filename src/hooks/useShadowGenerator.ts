import { useMemo } from 'react'
import type { ShadowGeneratorConfig, GeneratedScale } from '../engine/types'
import { generateShadowScale } from '../engine/generate'

export function useShadowGenerator(config: ShadowGeneratorConfig): GeneratedScale {
  return useMemo(() => generateShadowScale(config), [
    config.steps,
    config.intensity,
    config.softness,
    config.lightAngle,
    config.colorMode,
    config.backgroundColor,
    config.shadowHue,
    config.shadowChroma,
    config.darkMode,
    config.darkOpacityMultiplier,
    config.darkSurfaceBase,
    config.darkBorderRing,
    config.blurExponent,
    config.offsetExponent,
    config.opacityExponent,
    config.spreadExponent,
    config.blurRange[0],
    config.blurRange[1],
    config.offsetRange[0],
    config.offsetRange[1],
    config.opacityRange[0],
    config.opacityRange[1],
    config.spreadRange[0],
    config.spreadRange[1],
    config.layersPerStep,
    config.includeBorderRing,
  ])
}
