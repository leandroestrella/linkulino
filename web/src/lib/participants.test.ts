import { describe, expect, it } from 'vitest'
import { defaultPayer } from './participants'

const people = [{ name: 'momra', icon: '🐠' }, { name: 'mara', icon: '⚽' }]

describe('defaultPayer', () => {
  it('is the signed-in person, whichever of the two they are', () => {
    expect(defaultPayer(people, 'momra')).toBe('momra')
    expect(defaultPayer(people, 'mara')).toBe('mara')
  })
  it("ignores case, and keeps the participant's own spelling", () => {
    expect(defaultPayer(people, 'Mara')).toBe('mara')
  })
  it('falls back to the first participant, or to nobody', () => {
    expect(defaultPayer(people, 'someone else')).toBe('momra')
    expect(defaultPayer(people, '')).toBe('momra')
    expect(defaultPayer([], 'mara')).toBe('')
  })
})
