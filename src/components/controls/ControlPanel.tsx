import { useState } from 'react'
import type { ShadowGeneratorConfig } from '../../engine/types'
import { RangeSlider } from './RangeSlider'
import { AnglePicker } from './AnglePicker'

interface ControlPanelProps {
  config: ShadowGeneratorConfig
  onChange: (config: ShadowGeneratorConfig) => void
}

export function ControlPanel({ config, onChange }: ControlPanelProps) {
  const [advancedOpen, setAdvancedOpen] = useState(false)

  function update(partial: Partial<ShadowGeneratorConfig>) {
    onChange({ ...config, ...partial })
  }

  return (
    <div className="panel panel-left">
      {/* Steps */}
      <div className="control-group">
        <div className="control-group-label">Elevation Scale</div>
        <RangeSlider
          label="Steps"
          value={config.steps}
          min={3}
          max={8}
          step={1}
          displayValue={String(config.steps)}
          onChange={v => update({ steps: v })}
        />
      </div>

      {/* Designer Controls */}
      <div className="control-group">
        <div className="control-group-label">Shadow Controls</div>
        <RangeSlider
          label="Intensity"
          value={config.intensity}
          min={0}
          max={1}
          displayValue={config.intensity.toFixed(2)}
          onChange={v => update({ intensity: v })}
        />
        <RangeSlider
          label="Softness"
          value={config.softness}
          min={0}
          max={1}
          displayValue={config.softness.toFixed(2)}
          onChange={v => update({ softness: v })}
        />
      </div>

      {/* Light Direction */}
      <div className="control-group">
        <div className="control-group-label">Light Source</div>
        <AnglePicker
          angle={config.lightAngle}
          onChange={v => update({ lightAngle: v })}
        />
      </div>

      <div className="divider" />

      {/* Color Mode */}
      <div className="control-group">
        <div className="control-group-label">Shadow Color</div>
        <div className="toggle-group">
          <button
            data-active={config.colorMode === 'tinted'}
            onClick={() => update({ colorMode: 'tinted' })}
          >
            Tinted
          </button>
          <button
            data-active={config.colorMode === 'achromatic'}
            onClick={() => update({ colorMode: 'achromatic' })}
          >
            Achromatic
          </button>
        </div>
      </div>

      {/* Layers */}
      <div className="control-group">
        <div className="control-group-label">Shadow Layers</div>
        <div className="toggle-group">
          <button
            data-active={config.layersPerStep === 2}
            onClick={() => update({ layersPerStep: 2 })}
          >
            2 layers
          </button>
          <button
            data-active={config.layersPerStep === 3}
            onClick={() => update({ layersPerStep: 3 })}
          >
            3 layers
          </button>
        </div>
      </div>

      {/* Border ring */}
      <div className="control-group">
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={config.includeBorderRing}
            onChange={e => update({ includeBorderRing: e.target.checked })}
          />
          Border ring (1px)
        </label>
      </div>

      <div className="divider" />

      {/* Dark Mode */}
      <div className="control-group">
        <div className="control-group-label">Dark Mode</div>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={config.darkMode}
            onChange={e => update({ darkMode: e.target.checked })}
          />
          Generate dark mode
        </label>
        {config.darkMode && (
          <>
            <div style={{ marginTop: 8 }}>
              <RangeSlider
                label="Opacity multiplier"
                value={config.darkOpacityMultiplier}
                min={2.0}
                max={4.0}
                step={0.1}
                displayValue={config.darkOpacityMultiplier.toFixed(1) + 'x'}
                onChange={v => update({ darkOpacityMultiplier: v })}
              />
            </div>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={config.darkBorderRing}
                onChange={e => update({ darkBorderRing: e.target.checked })}
              />
              White border ring
            </label>
          </>
        )}
      </div>

      <div className="divider" />

      {/* Advanced */}
      <button
        className="collapsible-trigger"
        data-open={advancedOpen}
        onClick={() => setAdvancedOpen(!advancedOpen)}
      >
        Advanced
        <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M3 5l3 3 3-3" />
        </svg>
      </button>

      {advancedOpen && (
        <div className="collapsible-content">
          <div className="control-group">
            <div className="control-group-label">Curve Exponents</div>
            <RangeSlider
              label="Blur"
              value={config.blurExponent}
              min={1.5}
              max={3.5}
              step={0.1}
              displayValue={config.blurExponent.toFixed(1)}
              onChange={v => update({ blurExponent: v })}
            />
            <RangeSlider
              label="Offset"
              value={config.offsetExponent}
              min={1.0}
              max={3.0}
              step={0.1}
              displayValue={config.offsetExponent.toFixed(1)}
              onChange={v => update({ offsetExponent: v })}
            />
            <RangeSlider
              label="Opacity"
              value={config.opacityExponent}
              min={0.2}
              max={1.0}
              step={0.05}
              displayValue={config.opacityExponent.toFixed(2)}
              onChange={v => update({ opacityExponent: v })}
            />
            <RangeSlider
              label="Spread"
              value={config.spreadExponent}
              min={0.5}
              max={2.5}
              step={0.1}
              displayValue={config.spreadExponent.toFixed(1)}
              onChange={v => update({ spreadExponent: v })}
            />
          </div>

          <div className="control-group">
            <div className="control-group-label">Blur Range (px)</div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type="number"
                value={config.blurRange[0]}
                min={0}
                max={10}
                onChange={e => update({ blurRange: [parseFloat(e.target.value) || 0, config.blurRange[1]] })}
              />
              <span className="control-label">to</span>
              <input
                type="number"
                value={config.blurRange[1]}
                min={10}
                max={120}
                onChange={e => update({ blurRange: [config.blurRange[0], parseFloat(e.target.value) || 48] })}
              />
            </div>
          </div>

          <div className="control-group">
            <div className="control-group-label">Offset Range (px)</div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type="number"
                value={config.offsetRange[0]}
                min={0}
                max={5}
                onChange={e => update({ offsetRange: [parseFloat(e.target.value) || 0, config.offsetRange[1]] })}
              />
              <span className="control-label">to</span>
              <input
                type="number"
                value={config.offsetRange[1]}
                min={5}
                max={60}
                onChange={e => update({ offsetRange: [config.offsetRange[0], parseFloat(e.target.value) || 25] })}
              />
            </div>
          </div>

          <div className="control-group">
            <div className="control-group-label">Opacity Range</div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                type="number"
                value={config.opacityRange[0]}
                min={0.01}
                max={0.5}
                step={0.01}
                onChange={e => update({ opacityRange: [parseFloat(e.target.value) || 0.07, config.opacityRange[1]] })}
              />
              <span className="control-label">to</span>
              <input
                type="number"
                value={config.opacityRange[1]}
                min={0.05}
                max={0.8}
                step={0.01}
                onChange={e => update({ opacityRange: [config.opacityRange[0], parseFloat(e.target.value) || 0.20] })}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
