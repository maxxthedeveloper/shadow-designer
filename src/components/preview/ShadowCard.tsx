import type { ShadowStep } from '../../engine/types'

interface ShadowCardProps {
  step: ShadowStep
  mode: 'light' | 'dark'
}

export function ShadowCard({ step, mode }: ShadowCardProps) {
  const shadow = mode === 'light' ? step.light : step.dark
  const surfaceColor = mode === 'dark' ? step.dark.surfaceColor : undefined

  return (
    <div
      className="shadow-card"
      style={{
        boxShadow: shadow.css,
        background: surfaceColor,
        backgroundClip: 'padding-box',
      }}
    >
      <span className="shadow-card-label">shadow-{step.index}</span>
    </div>
  )
}
