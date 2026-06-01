import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { ensureAudio, playNote, releaseAllNotes, releaseNote } from '../lib/audio'
import { keyboardNoteMap, notes, whiteKeyCount, type PianoNote } from '../lib/notes'
import { PianoKey } from './PianoKey'
import { Waveform } from './Waveform'

type ActiveInputs = Map<string, Set<string>>

function nextInputState(
  current: ActiveInputs,
  note: string,
  source: string,
  isActive: boolean,
) {
  const next = new Map(current)
  const sources = new Set(next.get(note))

  if (isActive) {
    sources.add(source)
    next.set(note, sources)
    return next
  }

  sources.delete(source)

  if (sources.size > 0) {
    next.set(note, sources)
  } else {
    next.delete(note)
  }

  return next
}

export function Piano() {
  const [activeInputs, setActiveInputs] = useState<ActiveInputs>(() => new Map())
  const [lastPlayedName, setLastPlayedName] = useState<string>()
  const activeInputsRef = useRef(activeInputs)
  const notesByName = useMemo(
    () => new Map(notes.map((note) => [note.name, note])),
    [],
  )

  useEffect(() => {
    activeInputsRef.current = activeInputs
  }, [activeInputs])

  const pressedNotes = useMemo(() => new Set(activeInputs.keys()), [activeInputs])
  const visualNote = useMemo(() => {
    if (lastPlayedName && pressedNotes.has(lastPlayedName)) {
      return notesByName.get(lastPlayedName)
    }

    const firstPressedName = pressedNotes.values().next().value
    return typeof firstPressedName === 'string'
      ? notesByName.get(firstPressedName)
      : undefined
  }, [lastPlayedName, notesByName, pressedNotes])

  const activateNote = useCallback(async (note: PianoNote, source: string) => {
    if (activeInputsRef.current.get(note.name)?.has(source)) {
      return
    }

    try {
      await ensureAudio()
      if (!activeInputsRef.current.has(note.name)) {
        playNote(note.name)
      }
      setLastPlayedName(note.name)
      setActiveInputs((current) => nextInputState(current, note.name, source, true))
    } catch (error) {
      console.error('Unable to start audio', error)
    }
  }, [])

  const deactivateNote = useCallback((note: PianoNote, source: string) => {
    const sources = activeInputsRef.current.get(note.name)

    if (!sources?.has(source)) {
      return
    }

    if (sources.size === 1) {
      releaseNote(note.name)
    }

    setActiveInputs((current) => nextInputState(current, note.name, source, false))
  }, [])

  const releaseEverything = useCallback(() => {
    releaseAllNotes()
    setActiveInputs(new Map())
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) {
        return
      }

      const note = keyboardNoteMap.get(event.key.toLowerCase())

      if (!note) {
        return
      }

      event.preventDefault()
      void activateNote(note, `keyboard:${event.key.toLowerCase()}`)
    }

    const handleKeyUp = (event: KeyboardEvent) => {
      const note = keyboardNoteMap.get(event.key.toLowerCase())

      if (!note) {
        return
      }

      event.preventDefault()
      deactivateNote(note, `keyboard:${event.key.toLowerCase()}`)
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('blur', releaseEverything)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('blur', releaseEverything)
    }
  }, [activateNote, deactivateNote, releaseEverything])

  return (
    <section className="piano-shell" aria-label="Playable piano keyboard">
      <Waveform note={visualNote} />
      <div className="piano-body">
        <div
          className="piano-keys"
          style={{ '--white-key-count': whiteKeyCount } as CSSProperties}
        >
          <div className="white-keys">
            {notes
              .filter((note) => note.kind === 'white')
              .map((note) => (
                <PianoKey
                  isPressed={pressedNotes.has(note.name)}
                  key={note.name}
                  note={note}
                  onPress={activateNote}
                  onRelease={deactivateNote}
                />
              ))}
          </div>
          <div className="black-keys">
            {notes
              .filter((note) => note.kind === 'black')
              .map((note) => (
                <PianoKey
                  isPressed={pressedNotes.has(note.name)}
                  key={note.name}
                  note={note}
                  onPress={activateNote}
                  onRelease={deactivateNote}
                />
              ))}
          </div>
        </div>
      </div>
    </section>
  )
}
