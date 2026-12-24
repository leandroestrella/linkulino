import type { Participant } from '@/api/types'

/**
 * Who a new expense is "paid by" until someone says otherwise: the signed-in
 * person, since whoever adds an expense most likely paid it. The first
 * participant when they aren't one of the two. Names are compared ignoring
 * case, and the participant's own spelling is returned, as the select needs.
 */
export function defaultPayer(participants: Participant[], signedInName: string): string {
  const lower = signedInName.toLowerCase()
  return (participants.find((p) => p.name.toLowerCase() === lower) ?? participants[0])?.name ?? ''
}
