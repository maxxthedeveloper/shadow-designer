import { useState, useMemo } from 'react'
import type { GeneratedScale, ExportFormat } from '../../engine/types'
import { formatExport } from '../../engine/export'
import { CodeBlock } from './CodeBlock'
import { TokenPreview } from './TokenPreview'

interface ExportPanelProps {
  scale: GeneratedScale
}

const FORMAT_OPTIONS: { value: ExportFormat; label: string; lang: string }[] = [
  { value: 'css', label: 'CSS Custom Properties', lang: 'css' },
  { value: 'tailwind', label: 'Tailwind v4 @theme', lang: 'css' },
  { value: 'dtcg', label: 'JSON Design Tokens (DTCG)', lang: 'json' },
  { value: 'style-dictionary', label: 'Style Dictionary', lang: 'json' },
  { value: 'raw', label: 'Raw CSS Classes', lang: 'css' },
]

export function ExportPanel({ scale }: ExportPanelProps) {
  const [format, setFormat] = useState<ExportFormat>('css')
  const [previewMode, setPreviewMode] = useState<'light' | 'dark'>('light')

  const code = useMemo(() => formatExport(scale, format), [scale, format])
  const formatOption = FORMAT_OPTIONS.find(f => f.value === format)!

  return (
    <div className="panel panel-right">
      {/* Format selector */}
      <div className="control-group">
        <div className="control-group-label">Export Format</div>
        <select
          value={format}
          onChange={e => setFormat(e.target.value as ExportFormat)}
        >
          {FORMAT_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Code output */}
      <div className="control-group">
        <CodeBlock code={code} language={formatOption.lang} />
      </div>

      <div className="divider" />

      {/* Token preview */}
      <div className="control-group">
        <div className="control-group-label">Token Preview</div>
        {scale.config.darkMode && (
          <div className="toggle-group" style={{ marginBottom: 8 }}>
            <button
              data-active={previewMode === 'light'}
              onClick={() => setPreviewMode('light')}
            >
              Light
            </button>
            <button
              data-active={previewMode === 'dark'}
              onClick={() => setPreviewMode('dark')}
            >
              Dark
            </button>
          </div>
        )}
        <div style={{ background: previewMode === 'dark' ? '#111118' : undefined, padding: 8, borderRadius: 'var(--radius-md)' }}>
          <TokenPreview scale={scale} mode={previewMode} />
        </div>
      </div>
    </div>
  )
}
