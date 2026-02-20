interface RangeSliderProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  displayValue?: string
  onChange: (value: number) => void
}

export function RangeSlider({
  label,
  value,
  min,
  max,
  step = 0.01,
  displayValue,
  onChange,
}: RangeSliderProps) {
  return (
    <div>
      <div className="control-row">
        <span className="control-label">{label}</span>
        <span className="control-value">{displayValue ?? value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
      />
    </div>
  )
}
