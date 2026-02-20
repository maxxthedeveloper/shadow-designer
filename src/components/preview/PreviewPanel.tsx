import { useState } from 'react'
import type { GeneratedScale } from '../../engine/types'
import { ShadowCard } from './ShadowCard'
import { ComponentPreview } from './ComponentPreview'

interface PreviewPanelProps {
  scale: GeneratedScale
}

export function PreviewPanel({ scale }: PreviewPanelProps) {
  const [mode, setMode] = useState<'light' | 'dark'>('light')
  const [view, setView] = useState<'cards' | 'components'>('cards')

  const isDark = mode === 'dark'

  return (
    <div className={`panel panel-center ${isDark ? 'preview-dark' : ''}`}>
      {/* Toolbar */}
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <div className="toggle-group">
          <button
            data-active={mode === 'light'}
            onClick={() => setMode('light')}
          >
            Light
          </button>
          <button
            data-active={mode === 'dark'}
            onClick={() => setMode('dark')}
          >
            Dark
          </button>
        </div>
        <div className="toggle-group">
          <button
            data-active={view === 'cards'}
            onClick={() => setView('cards')}
          >
            Cards
          </button>
          <button
            data-active={view === 'components'}
            onClick={() => setView('components')}
          >
            Components
          </button>
        </div>
      </div>

      {/* Cards view */}
      {view === 'cards' && (
        <div className="card-grid">
          {scale.steps.map(step => (
            <ShadowCard key={step.index} step={step} mode={mode} />
          ))}
        </div>
      )}

      {/* Components view */}
      {view === 'components' && (
        <ComponentPreview steps={scale.steps} mode={mode} />
      )}
    </div>
  )
}
