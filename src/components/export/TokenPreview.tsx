import type { GeneratedScale } from '../../engine/types'

interface TokenPreviewProps {
  scale: GeneratedScale
  mode: 'light' | 'dark'
}

export function TokenPreview({ scale, mode }: TokenPreviewProps) {
  return (
    <div className="token-list">
      {scale.steps.map(step => {
        const shadow = mode === 'light' ? step.light : step.dark
        const bg = mode === 'dark' ? step.dark.surfaceColor : 'white'
        return (
          <div key={step.index} className="token-item">
            <span className="token-label">shadow-{step.index}</span>
            <div
              className="token-swatch"
              style={{
                boxShadow: shadow.css,
                background: bg,
                backgroundClip: 'padding-box',
              }}
            />
          </div>
        )
      })}
    </div>
  )
}
