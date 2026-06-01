import * as Tone from 'tone'

let synth: Tone.PolySynth<Tone.Synth> | undefined

function getSynth() {
  if (!synth) {
    synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: 'triangle8',
      },
      envelope: {
        attack: 0.01,
        decay: 0.18,
        sustain: 0.36,
        release: 0.75,
      },
    }).toDestination()

    synth.volume.value = -8
  }

  return synth
}

export async function ensureAudio() {
  await Tone.start()
  getSynth()
}

export function playNote(note: string) {
  getSynth().triggerAttack(note, Tone.now(), 0.75)
}

export function releaseNote(note: string) {
  synth?.triggerRelease(note, Tone.now())
}

export function releaseAllNotes() {
  synth?.releaseAll(Tone.now())
}
