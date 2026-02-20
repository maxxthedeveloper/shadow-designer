import type { ShadowStep } from '../../engine/types'

interface ComponentPreviewProps {
  steps: ShadowStep[]
  mode: 'light' | 'dark'
}

export function ComponentPreview({ steps, mode }: ComponentPreviewProps) {
  if (steps.length < 4) return null

  const getShadow = (index: number) => {
    const step = steps[Math.min(index, steps.length - 1)]
    return mode === 'light' ? step.light.css : step.dark.css
  }

  const getSurface = (index: number) => {
    if (mode === 'light') return undefined
    const step = steps[Math.min(index, steps.length - 1)]
    return step.dark.surfaceColor
  }

  return (
    <div className="component-preview">
      {/* Button - shadow-1 */}
      <div
        className="preview-button"
        style={{
          boxShadow: getShadow(0),
          background: getSurface(0),
          backgroundClip: 'padding-box',
        }}
      >
        Button
      </div>

      {/* Input - shadow-1 */}
      <div
        className="preview-input"
        style={{
          boxShadow: getShadow(0),
          background: getSurface(0),
          backgroundClip: 'padding-box',
        }}
      >
        Search...
      </div>

      {/* Tooltip - shadow-3 */}
      <div
        className="preview-tooltip"
        style={{
          boxShadow: getShadow(2),
        }}
      >
        Tooltip text
      </div>

      {/* Dialog - shadow-5 */}
      <div
        className="preview-dialog"
        style={{
          boxShadow: getShadow(Math.min(4, steps.length - 1)),
          background: getSurface(Math.min(4, steps.length - 1)),
          backgroundClip: 'padding-box',
        }}
      >
        <div className="preview-dialog-title">Confirm</div>
        <div className="preview-dialog-body">Are you sure?</div>
        <div className="preview-dialog-actions">
          <button className="btn btn-secondary" style={{ boxShadow: getShadow(0) }}>Cancel</button>
          <button className="btn btn-primary" style={{ boxShadow: getShadow(1) }}>Confirm</button>
        </div>
      </div>
    </div>
  )
}
