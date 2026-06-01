export type KeyKind = 'white' | 'black'

export type PianoNote = {
  color: string
  frequency: number
  kind: KeyKind
  label: string
  name: string
  keyboardKey?: string
  left: number
}

const pitchPattern = [
  ['C', 'white'],
  ['C#', 'black'],
  ['D', 'white'],
  ['D#', 'black'],
  ['E', 'white'],
  ['F', 'white'],
  ['F#', 'black'],
  ['G', 'white'],
  ['G#', 'black'],
  ['A', 'white'],
  ['A#', 'black'],
  ['B', 'white'],
] as const

const keyboardKeys = [
  'z',
  's',
  'x',
  'd',
  'c',
  'v',
  'g',
  'b',
  'h',
  'n',
  'j',
  'm',
  'q',
  '2',
  'w',
  '3',
  'e',
  'r',
  '5',
  't',
  '6',
  'y',
  '7',
  'u',
]

const noteColors = [
  '#ff4d6d',
  '#ff7a45',
  '#ffb703',
  '#f9dc5c',
  '#b8f35a',
  '#5cff8d',
  '#2ee6a6',
  '#39d5ff',
  '#4da3ff',
  '#6c7cff',
  '#9b5cff',
  '#d65cff',
  '#ff5cbe',
  '#ff5c7a',
  '#ff9d42',
  '#ffd166',
  '#d6ff5c',
  '#7cff6b',
  '#42ffd2',
  '#5ce1ff',
  '#5c8cff',
  '#836bff',
  '#bd5cff',
  '#ff70e0',
]

const octaveNumbers = [4, 5]

const semitoneFromA4: Record<string, number> = {
  C: -9,
  'C#': -8,
  D: -7,
  'D#': -6,
  E: -5,
  F: -4,
  'F#': -3,
  G: -2,
  'G#': -1,
  A: 0,
  'A#': 1,
  B: 2,
}

function getFrequency(pitch: string, octave: number) {
  const semitoneDistance = semitoneFromA4[pitch] + (octave - 4) * 12
  return Number((440 * 2 ** (semitoneDistance / 12)).toFixed(2))
}

function createNotes() {
  let keyboardIndex = 0
  let whiteIndex = -1
  const result: PianoNote[] = []

  for (const octave of octaveNumbers) {
    for (const [pitch, kind] of pitchPattern) {
      if (kind === 'white') {
        whiteIndex += 1
      }

      result.push({
        color: noteColors[keyboardIndex],
        frequency: getFrequency(pitch, octave),
        kind,
        label: `${pitch.replace('#', ' sharp ')}${octave}`,
        left: kind === 'black' ? (whiteIndex + 1) / 14 : 0,
        name: `${pitch}${octave}`,
        keyboardKey: keyboardKeys[keyboardIndex],
      })

      keyboardIndex += 1
    }
  }

  return result
}

export const notes = createNotes()
export const whiteKeyCount = notes.filter((note) => note.kind === 'white').length
export const keyboardNoteMap = new Map(
  notes
    .filter((note) => note.keyboardKey)
    .map((note) => [note.keyboardKey as string, note]),
)
