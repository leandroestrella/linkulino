import type { Participant } from '@/api/types'

/** Participant name → share of an expense, in percent. */
export type Splits = Record<string, number>

/** Splits 100% evenly across participants, rounding the remainder onto the first one. */
export function evenSplit(participants: Participant[]): Splits {
  if (participants.length === 0) return {}
  const share = Math.floor(100 / participants.length)
  const remainder = 100 - share * participants.length
  return Object.fromEntries(
    participants.map((p, i) => [p.name, i === 0 ? share + remainder : share]),
  )
}

/** 100% for one participant, 0 for everyone else. */
export function soloSplit(participants: Participant[], name: string): Splits {
  return Object.fromEntries(participants.map((p) => [p.name, p.name === name ? 100 : 0]))
}

/** The split an expense gets unless someone picks another: all the traveller's on a solo trip, even otherwise. */
export function defaultSplit(participants: Participant[], traveller = ''): Splits {
  return traveller ? soloSplit(participants, traveller) : evenSplit(participants)
}

/** Whether two splits give every participant the same share, to the nearest percent. */
export function sameSplit(a: Splits, b: Splits, participants: Participant[]): boolean {
  return participants.every((p) => Math.round(a[p.name] ?? 0) === Math.round(b[p.name] ?? 0))
}
