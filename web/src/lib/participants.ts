import type { Participant } from '@/api/types'

/**
 * The participant a form starts on until someone picks another (who paid an
 * expense, who takes a solo trip): the signed-in person, or the first
 * participant when they aren't one of the two. Names are compared ignoring
 * case, and the participant's own spelling is returned, as the forms need.
 */
export function signedInOrFirst(participants: Participant[], signedInName: string): string {
  const lower = signedInName.toLowerCase()
  return (participants.find((p) => p.name.toLowerCase() === lower) ?? participants[0])?.name ?? ''
}
