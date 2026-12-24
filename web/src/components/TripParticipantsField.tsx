import { useTranslation } from 'react-i18next'
import type { Participant } from '@/api/types'
import { useAuth } from '@/auth/AuthProvider'
import { PersonIcon } from '@/components/PersonName'
import { signedInOrFirst } from '@/lib/participants'
import { Button, Label } from '@lndrstrll/pomuku-ui'

/**
 * How many people go on a trip, and who when it is only one: shared by the
 * forms that create and edit a trip. `traveller` is that person's name, '' when
 * everyone goes. Picking 1 starts on whoever is signed in.
 */
export function TripParticipantsField({
  participants,
  traveller,
  onChange,
}: {
  participants: Participant[]
  traveller: string
  onChange: (traveller: string) => void
}) {
  const { t } = useTranslation()
  const { participantName } = useAuth()
  // With one person on the `Users` tab there is nothing to choose.
  if (participants.length < 2) return null

  return (
    <div className="flex flex-wrap gap-x-6 gap-y-4">
      <div role="group" aria-labelledby="trip-participants" className="flex flex-col gap-1.5">
        <Label id="trip-participants">{t('trips.participants')}</Label>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={traveller ? 'default' : 'outline'}
            aria-pressed={Boolean(traveller)}
            onClick={() => traveller || onChange(signedInOrFirst(participants, participantName))}
          >
            {t('overview.personCount', { count: 1 })}
          </Button>
          <Button
            type="button"
            size="sm"
            variant={traveller ? 'outline' : 'default'}
            aria-pressed={!traveller}
            onClick={() => onChange('')}
          >
            {t('overview.personCount', { count: participants.length })}
          </Button>
        </div>
      </div>
      {traveller && (
        <div role="group" aria-labelledby="trip-traveller" className="flex flex-col gap-1.5">
          <Label id="trip-traveller">{t('trips.traveller')}</Label>
          <div className="flex flex-wrap gap-2">
            {participants.map((p) => (
              <Button
                key={p.name}
                type="button"
                size="sm"
                variant={traveller === p.name ? 'default' : 'outline'}
                aria-pressed={traveller === p.name}
                onClick={() => onChange(p.name)}
              >
                <PersonIcon icon={p.icon} /> {p.name}
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
