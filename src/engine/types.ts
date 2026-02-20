export interface ShadowGeneratorConfig {
  // Designer-level controls
  steps: number              // 3-8, default 6
  intensity: number          // 0-1, maps to base opacity range
  softness: number           // 0-1, maps to blur exponent
  lightAngle: number         // 0-360 degrees, default 225 (top-left)

  // Shadow color
  colorMode: 'tinted' | 'achromatic'
  backgroundColor: string    // oklch() string for tinting
  shadowHue: number          // 0-360, fallback hue
  shadowChroma: number       // 0-0.1, default 0.015

  // Dark mode
  darkMode: boolean
  darkOpacityMultiplier: number  // 2.5-4.0, default 3.0
  darkSurfaceBase: string        // oklch() for dark surface base
  darkBorderRing: boolean        // add white ring in dark mode

  // Advanced (engineer-level)
  blurExponent: number       // 2.0-3.0, default 2.4
  offsetExponent: number     // 1.5-2.5, default 1.8
  opacityExponent: number    // 0.4-0.8, default 0.6
  spreadExponent: number     // 1.0-2.0, default 1.5
  blurRange: [number, number]     // [min, max] in px
  offsetRange: [number, number]
  opacityRange: [number, number]
  spreadRange: [number, number]
  layersPerStep: 2 | 3
  includeBorderRing: boolean
}

export interface ShadowLayer {
  offsetX: number
  offsetY: number
  blur: number
  spread: number
  color: string    // oklch color without alpha
  opacity: number
  inset?: boolean
}

export interface ShadowStep {
  index: number  // 1-based
  light: {
    layers: ShadowLayer[]
    borderRing: ShadowLayer | null
    css: string
  }
  dark: {
    layers: ShadowLayer[]
    borderRing: ShadowLayer | null
    innerGlow: ShadowLayer | null
    surfaceColor: string
    css: string
  }
}

export interface GeneratedScale {
  config: ShadowGeneratorConfig
  steps: ShadowStep[]
}

export type ExportFormat =
  | 'css'
  | 'tailwind'
  | 'dtcg'
  | 'style-dictionary'
  | 'raw'

export const DEFAULT_CONFIG: ShadowGeneratorConfig = {
  steps: 6,
  intensity: 0.5,
  softness: 0.5,
  lightAngle: 225,

  colorMode: 'tinted',
  backgroundColor: 'oklch(0.97 0.01 250)',
  shadowHue: 250,
  shadowChroma: 0.015,

  darkMode: true,
  darkOpacityMultiplier: 3.0,
  darkSurfaceBase: 'oklch(0.15 0.01 250)',
  darkBorderRing: true,

  blurExponent: 2.4,
  offsetExponent: 1.8,
  opacityExponent: 0.6,
  spreadExponent: 1.5,
  blurRange: [1, 48],
  offsetRange: [1, 25],
  opacityRange: [0.07, 0.20],
  spreadRange: [-12, 0],
  layersPerStep: 2,
  includeBorderRing: true,
}
