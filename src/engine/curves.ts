/**
 * Power curve: interpolates from min to max using t^exponent.
 * Used for blur, offset, spread — properties that grow with elevation.
 */
export function powerCurve(
  t: number,
  exponent: number,
  min: number,
  max: number,
): number {
  return min + (max - min) * Math.pow(t, exponent)
}

/**
 * Inverse power curve: interpolates from max to min using t^exponent.
 * Used for opacity — higher elevation = lighter shadow.
 */
export function inversePowerCurve(
  t: number,
  exponent: number,
  min: number,
  max: number,
): number {
  return max - (max - min) * Math.pow(t, exponent)
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function degToRad(degrees: number): number {
  return (degrees * Math.PI) / 180
}

export function round(value: number, decimals = 0): number {
  const factor = Math.pow(10, decimals)
  return Math.round(value * factor) / factor
}

/**
 * Maps a designer-friendly 0-1 value to a parameter range.
 * Used to convert "intensity" and "softness" knobs to engine params.
 */
export function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
): number {
  return outMin + ((value - inMin) / (inMax - inMin)) * (outMax - outMin)
}
