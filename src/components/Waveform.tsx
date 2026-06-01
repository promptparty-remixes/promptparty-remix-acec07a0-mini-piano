import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import type { PianoNote } from '../lib/notes'

type WaveformProps = {
  note?: PianoNote
}

const VIEWBOX_WIDTH = 1000
const VIEWBOX_HEIGHT = 220
const MIDLINE_Y = VIEWBOX_HEIGHT / 2
const POINT_COUNT = 120
const TWO_PI = Math.PI * 2
const FREQUENCY_TO_CYCLE_DIVISOR = 130.81

function createWavePath(frequency: number, intensity: number, phase: number) {
  const amplitude = intensity * 58
  const cycles = frequency / FREQUENCY_TO_CYCLE_DIVISOR
  const points: string[] = []

  for (let index = 0; index <= POINT_COUNT; index += 1) {
    const progress = index / POINT_COUNT
    const x = progress * VIEWBOX_WIDTH
    const y = MIDLINE_Y - Math.sin(progress * TWO_PI * cycles + phase) * amplitude
    points.push(`${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`)
  }

  return points.join(' ')
}

export function Waveform({ note }: WaveformProps) {
  const [displayNote, setDisplayNote] = useState<PianoNote | undefined>(note)
  const [intensity, setIntensity] = useState(note ? 1 : 0)
  const [phase, setPhase] = useState(0)
  const intensityRef = useRef(intensity)

  useEffect(() => {
    intensityRef.current = intensity
  }, [intensity])

  useEffect(() => {
    if (note) {
      setDisplayNote(note)
    }
  }, [note])

  const targetIntensity = note ? 1 : 0

  useEffect(() => {
    let frameId = 0
    let lastTime = performance.now()

    const tick = (time: number) => {
      const delta = Math.min(time - lastTime, 64)
      lastTime = time

      setIntensity((current) => {
        const easing = 1 - Math.exp(-delta / 120)
        const next = current + (targetIntensity - current) * easing
        return Math.abs(next - targetIntensity) < 0.004 ? targetIntensity : next
      })

      if (targetIntensity === 1) {
        setPhase((current) => (current + delta * 0.01) % TWO_PI)
      }

      if (
        targetIntensity === 1 ||
        Math.abs(intensityRef.current - targetIntensity) > 0.006
      ) {
        frameId = requestAnimationFrame(tick)
      }
    }

    frameId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frameId)
    }
  }, [targetIntensity])

  const frequency = displayNote?.frequency ?? 261.63
  const path = useMemo(
    () => createWavePath(frequency, intensity, phase),
    [frequency, intensity, phase],
  )
  const strokeColor = note ? displayNote?.color ?? '#f8f8fb' : '#f8f8fb'
  const title = note
    ? `${note.label} sine wave at ${note.frequency.toFixed(2)} hertz`
    : 'Flat line waiting for a note'

  return (
    <div
      aria-label={title}
      className="waveform-panel"
      style={{ '--wave-color': strokeColor } as CSSProperties}
    >
      <svg
        aria-hidden="true"
        className="sine-visualizer"
        focusable="false"
        viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
      >
        <path
          className="sine-guide"
          d={`M 0 ${MIDLINE_Y} L ${VIEWBOX_WIDTH} ${MIDLINE_Y}`}
        />
        <path className="sine-wave" d={path} stroke={strokeColor} />
      </svg>
      <p className="waveform-caption">
        {note
          ? `${note.name} · ${note.frequency.toFixed(2)} Hz`
          : 'Play a key to bend the line into sound'}
      </p>
    </div>
  )
}
