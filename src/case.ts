export type Reality = 'present' | 'echo'
export type Clue = { id: string; title: string; detail: string; location: string; reality: Reality; category: string; unlocks: string[] }
export type Theory = { id: string; title: string; explanation: string; requires: string[]; confidence: number }

export const caseFile = {
  title: 'THE NINTH BELL',
  subtitle: 'A city remembers what its history erased.',
  briefing: 'At 02:17, the bell tower rang nine times. The tower has only eight bells. By morning, the city archivist, Elian Voss, had vanished — and every official record insisted he had never existed.',
  truth: 'Seventeen years ago, the city council concealed the evacuation failure during the flood. Elian discovered the original bell ledger and hid the ninth bell’s record in the Echo archive. Mara, the current archivist, helped him disappear to protect the witnesses. The bell is a coded signal, not a supernatural event.',
  clues: [
    { id: 'ledger', title: 'The altered ledger', detail: 'A page lists nine bells, but the ink for the ninth entry is newer than the surrounding entries. The paper carries a faint salt stain.', location: 'Archive reading room', reality: 'present', category: 'DOCUMENT', unlocks: ['salt-mark'] },
    { id: 'salt-mark', title: 'Salt beneath the varnish', detail: 'In the Echo, the same desk is water-damaged. A tide mark reaches exactly the height of the old evacuation map.', location: 'Archive reading room', reality: 'echo', category: 'TRACE', unlocks: ['map'] },
    { id: 'map', title: 'The evacuation map', detail: 'The map marks a sealed passage below the bell tower. Its route avoids the district named in the official report.', location: 'Flood records vault', reality: 'echo', category: 'MAP', unlocks: ['witness'] },
    { id: 'witness', title: 'A witness who remembers', detail: 'A retired lamplighter recalls carrying a second ledger out of the tower. He says someone changed the evacuation signal.', location: 'Old market', reality: 'present', category: 'TESTIMONY', unlocks: ['signal'] },
    { id: 'signal', title: 'The nine-note pattern', detail: 'The bell sequence matches the spacing of marks on the hidden passage door. It is a location code, not a message from beyond.', location: 'Bell tower', reality: 'echo', category: 'PATTERN', unlocks: ['mara'] },
    { id: 'mara', title: 'Mara’s annotation', detail: 'A note in Mara’s handwriting says: “He did not die. We moved the record where the water could not reach.”', location: 'Bell tower', reality: 'present', category: 'HANDWRITING', unlocks: [] }
  ] satisfies Clue[],
  theories: [
    { id: 'haunting', title: 'A supernatural warning', explanation: 'The ninth bell is an unexplained presence trying to warn the city.', requires: ['ledger'], confidence: 18 },
    { id: 'coverup', title: 'The erased evacuation', explanation: 'The ninth bell and missing archivist are connected to a concealed historical event.', requires: ['ledger', 'salt-mark', 'map'], confidence: 76 },
    { id: 'mara', title: 'Mara helped Elian disappear', explanation: 'Mara protected Elian and hid evidence of the original evacuation.', requires: ['witness', 'signal', 'mara'], confidence: 94 }
  ] satisfies Theory[]
}

export function evaluateTheory(theory: Theory, discovered: string[]) {
  const found = theory.requires.filter(id => discovered.includes(id))
  const missing = theory.requires.filter(id => !discovered.includes(id))
  const ratio = found.length / theory.requires.length
  return { found, missing, supported: Math.round(ratio * 100), status: missing.length === 0 ? 'SUPPORTED' : found.length ? 'INCOMPLETE' : 'UNTESTED' }
}

export function nextClues(discovered: string[]) {
  return caseFile.clues.filter(clue => !discovered.includes(clue.id) && clue.unlocks.every(id => discovered.includes(id) || !caseFile.clues.some(c => c.id === id)))
}