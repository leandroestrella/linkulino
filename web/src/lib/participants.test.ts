import { describe, expect, it } from 'vitest'
import { signedInOrFirst } from './participants'

const people = [{ name: 'momra', icon: '🐠' }, { name: 'mara', icon: '⚽' }]

describe('signedInOrFirst', () => {
  it('is the signed-in person, whichever of the two they are', () => {
    expect(signedInOrFirst(people, 'momra')).toBe('momra')
    expect(signedInOrFirst(people, 'mara')).toBe('mara')
  })
  it("ignores case, and keeps the participant's own spelling", () => {
    expect(signedInOrFirst(people, 'Mara')).toBe('mara')
  })
  it('falls back to the first participant, or to nobody', () => {
    expect(signedInOrFirst(people, 'someone else')).toBe('momra')
    expect(signedInOrFirst(people, '')).toBe('momra')
    expect(signedInOrFirst([], 'mara')).toBe('')
  })
})
