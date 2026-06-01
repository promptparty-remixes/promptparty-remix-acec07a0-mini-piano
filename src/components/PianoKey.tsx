import type { CSSProperties, PointerEvent } from 'react'
import type { PianoNote } from '../lib/notes'

type PianoKeyProps = {
  isPressed: boolean
  note: PianoNote
  onPress: (note: PianoNote, source: string) => void | Promise<void>
  onRelease: (note: PianoNote, source: string) => void
}

function pointerSource(event: PointerEvent<HTMLButtonElement>) {
  return `pointer:${event.pointerId}`
}

export function PianoKey({ isPressed, note, onPress, onRelease }: PianoKeyProps) {
  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault()
    event.currentTarget.focus({ preventScroll: true })
    void onPress(note, pointerSource(event))
  }

  const handlePointerRelease = (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault()
    onRelease(note, pointerSource(event))
  }

  const style =
    note.kind === 'black'
      ? ({ '--black-key-left': `${note.left * 100}%` } as CSSProperties)
      : undefined

  const shortcut = note.keyboardKey ? `, keyboard key ${note.keyboardKey}` : ''

  return (
    <button
      aria-label={`Play ${note.label}${shortcut}`}
      aria-pressed={isPressed}
      className={`piano-key piano-key--${note.kind}`}
      data-note={note.name}
      data-pressed={isPressed ? 'true' : 'false'}
      onPointerCancel={handlePointerRelease}
      onPointerDown={handlePointerDown}
      onPointerLeave={handlePointerRelease}
      onPointerUp={handlePointerRelease}
      style={style}
      type="button"
    />
  )
}
