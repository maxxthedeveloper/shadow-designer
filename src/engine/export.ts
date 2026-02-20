import type { GeneratedScale, ExportFormat } from './types'

/**
 * Format generated shadows into various export formats.
 */
export function formatExport(scale: GeneratedScale, format: ExportFormat): string {
  switch (format) {
    case 'css':
      return formatCSS(scale)
    case 'tailwind':
      return formatTailwind(scale)
    case 'dtcg':
      return formatDTCG(scale)
    case 'style-dictionary':
      return formatStyleDictionary(scale)
    case 'raw':
      return formatRaw(scale)
  }
}

function formatCSS(scale: GeneratedScale): string {
  const lines: string[] = [':root {']

  for (const step of scale.steps) {
    lines.push(`  --shadow-${step.index}:`)
    lines.push(`    ${step.light.css};`)
    lines.push('')
  }

  lines.push('}')

  if (scale.config.darkMode) {
    lines.push('')
    lines.push('@media (prefers-color-scheme: dark) {')
    lines.push('  :root {')

    for (const step of scale.steps) {
      lines.push(`    --shadow-${step.index}:`)
      lines.push(`      ${step.dark.css};`)
      lines.push('')
    }

    // Surface elevation tokens
    for (const step of scale.steps) {
      lines.push(`    --surface-${step.index}: ${step.dark.surfaceColor};`)
    }

    lines.push('  }')
    lines.push('}')
  }

  return lines.join('\n')
}

function formatTailwind(scale: GeneratedScale): string {
  const lines: string[] = [
    '@theme {',
    '  --shadow-*: initial;',
    '',
  ]

  for (const step of scale.steps) {
    lines.push(`  --shadow-${step.index}:`)
    lines.push(`    ${step.light.css};`)
    lines.push('')
  }

  lines.push('}')

  if (scale.config.darkMode) {
    lines.push('')
    lines.push('/* Dark mode: use with .dark class or @media (prefers-color-scheme: dark) */')
    lines.push('@theme {')

    for (const step of scale.steps) {
      lines.push(`  --shadow-dark-${step.index}:`)
      lines.push(`    ${step.dark.css};`)
      lines.push('')
    }

    for (const step of scale.steps) {
      lines.push(`  --color-surface-${step.index}: ${step.dark.surfaceColor};`)
    }

    lines.push('}')
  }

  return lines.join('\n')
}

function formatDTCG(scale: GeneratedScale): string {
  const tokens: Record<string, unknown> = {
    shadow: {
      $type: 'shadow',
    },
  }

  const descriptions = [
    'Subtle elevation for inputs and cards',
    'Low elevation for raised cards',
    'Medium elevation for dropdowns and popovers',
    'High elevation for tooltips and toasts',
    'Higher elevation for drawers and sheets',
    'Maximum elevation for modals and dialogs',
    'Extra elevation level 7',
    'Extra elevation level 8',
  ]

  for (const step of scale.steps) {
    const layers = step.light.borderRing
      ? [step.light.borderRing, ...step.light.layers]
      : step.light.layers

    const value = layers.map(layer => ({
      offsetX: `${layer.offsetX}px`,
      offsetY: `${layer.offsetY}px`,
      blur: `${layer.blur}px`,
      spread: `${layer.spread}px`,
      color: `oklch(${layer.color} / ${layer.opacity})`,
    }))

    ;(tokens.shadow as Record<string, unknown>)[step.index.toString()] = {
      $value: value,
      $description: descriptions[step.index - 1] || `Elevation level ${step.index}`,
    }
  }

  return JSON.stringify(tokens, null, 2)
}

function formatStyleDictionary(scale: GeneratedScale): string {
  // Style Dictionary uses the same DTCG format with a config wrapper
  const dtcg = JSON.parse(formatDTCG(scale))

  const output = {
    source: ['tokens/**/*.json'],
    platforms: {
      css: {
        transformGroup: 'css',
        buildPath: 'build/css/',
        files: [
          {
            destination: 'shadows.css',
            format: 'css/variables',
            filter: { type: 'shadow' },
          },
        ],
      },
    },
    tokens: dtcg,
  }

  return JSON.stringify(output, null, 2)
}

function formatRaw(scale: GeneratedScale): string {
  const lines: string[] = []

  for (const step of scale.steps) {
    lines.push(`/* Shadow ${step.index} */`)
    lines.push(`.shadow-${step.index} {`)
    lines.push(`  box-shadow:`)
    lines.push(`    ${step.light.css};`)

    // Include background-clip for border-ring technique (Derek Briggs / @jamesm)
    if (step.light.borderRing) {
      lines.push(`  background-clip: padding-box;`)
    }

    lines.push('}')
    lines.push('')
  }

  if (scale.config.darkMode) {
    lines.push('/* Dark mode */')
    for (const step of scale.steps) {
      lines.push(`.dark .shadow-${step.index} {`)
      lines.push(`  background: ${step.dark.surfaceColor};`)
      lines.push(`  box-shadow:`)
      lines.push(`    ${step.dark.css};`)
      if (step.dark.borderRing) {
        lines.push(`  background-clip: padding-box;`)
      }
      lines.push('}')
      lines.push('')
    }
  }

  return lines.join('\n')
}
