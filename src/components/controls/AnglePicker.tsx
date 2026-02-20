import { useCallback, useRef } from 'react'

interface AnglePickerProps {
  angle: number
  onChange: (angle: number) => void
}

export function AnglePicker({ angle, onChange }: AnglePickerProps) {
  const circleRef = useRef<HTMLDivElement>(null)

  const getAngleFromEvent = useCallback(
    (clientX: number, clientY: number) => {
      const el = circleRef.current
      if (!el) return angle
      const rect = el.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = clientX - cx
      const dy = clientY - cy
      let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90
      if (deg < 0) deg += 360
      return Math.round(deg) % 360
    },
    [angle],
  )

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault()
      const el = circleRef.current
      if (!el) return
      el.setPointerCapture(e.pointerId)
      onChange(getAngleFromEvent(e.clientX, e.clientY))
    },
    [getAngleFromEvent, onChange],
  )

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!circleRef.current?.hasPointerCapture(e.pointerId)) return
      onChange(getAngleFromEvent(e.clientX, e.clientY))
    },
    [getAngleFromEvent, onChange],
  )

  // Position the dot on the circle edge
  const rad = ((angle - 90) * Math.PI) / 180
  const radius = 24 // circle visual radius
  const dotX = 32 + radius * Math.cos(rad)
  const dotY = 32 + radius * Math.sin(rad)

  return (
    <div>
      <div className="control-row">
        <span className="control-label">Light angle</span>
        <span className="control-value">{angle}&deg;</span>
      </div>
      <div
        ref={circleRef}
        className="angle-picker"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
      >
        <div className="angle-picker-center" />
        <div
          className="angle-picker-dot"
          style={{ left: dotX, top: dotY }}
        />
      </div>
    </div>
  )
}
