import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { deleteTrip, getExpenses, getParticipants, getTrips, resplitTrip, updateTrip } from '@/api/client'
import type { Expense, Participant } from '@/api/types'
import { useAuth } from '@/auth/AuthProvider'
import { BackLink } from '@/components/BackLink'
import { TripParticipantsField } from '@/components/TripParticipantsField'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  LoadingAvatar,
} from '@lndrstrll/pomuku-ui'
import { useAdminAction } from '@/hooks/useAdminAction'
import { defaultSplit, sameSplit } from '@/lib/splits'

export function TripEditPage() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { status, authorized, canWrite } = useAuth()
  const { tripId } = useParams<{ tripId: string }>()

  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [traveller, setTraveller] = useState('')
  /** Who the trip was for when it was opened, to tell whether that changed. */
  const [savedTraveller, setSavedTraveller] = useState('')
  const [participants, setParticipants] = useState<Participant[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [askingSplits, setAskingSplits] = useState(false)
  const { run, busy, error, setError } = useAdminAction()
  const [loaded, setLoaded] = useState(false)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    void Promise.all([getTrips(), getParticipants(), getExpenses(tripId)])
      .then(([trips, people, spent]) => {
        setParticipants(people)
        setExpenses(spent)
        const existing = trips.find((trip) => trip.id === tripId)
        if (existing) {
          setName(existing.name)
          setEmoji(existing.emoji)
          setStartDate(existing.startDate)
          setEndDate(existing.endDate)
          setTraveller(existing.traveller)
          setSavedTraveller(existing.traveller)
        }
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoaded(true))
  }, [tripId])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!name.trim()) return setError(t('trips.errorNameRequired'))
    if (endDate < startDate) return setError(t('trips.errorDateRange'))

    // What happens to the expenses already there is the person's call, asked
    // only when the change would make a difference to at least one.
    const split = defaultSplit(participants, traveller)
    if (traveller !== savedTraveller && expenses.some((expense) => !sameSplit(expense.splits, split, participants))) {
      return setAskingSplits(true)
    }
    await save(false)
  }

  async function save(resplit: boolean) {
    if (!tripId) return
    await run(
      async () => {
        const updated = await updateTrip(tripId, { name: name.trim(), emoji: emoji.trim() || '🧳', startDate, endDate, traveller })
        if (resplit) await resplitTrip(tripId)
        return updated
      },
      (updated) => navigate(`/trips/${updated.id}`),
    )
  }

  async function handleDelete() {
    if (!tripId || !window.confirm(t('trips.deleteConfirm'))) return
    await run(
      () => deleteTrip(tripId),
      () => navigate('/'),
    )
  }

  const ready = canWrite

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
      {tripId && <BackLink to={`/trips/${tripId}`}>{t('nav.backToTrip', { trip: tripId })}</BackLink>}
      <Card>
        <CardHeader>
          <CardTitle>{t('trips.edit')}</CardTitle>
        </CardHeader>
        <CardContent>
          {!ready && status !== 'signed-in' && (
            <p className="text-muted-foreground">{t('form.signInPrompt')}</p>
          )}
          {!ready && status === 'signed-in' && !authorized && (
            <p className="text-destructive">{t('form.notAllowlisted')}</p>
          )}
          {ready && !loaded && <LoadingAvatar />}
          {ready && loaded && loadError && <p className="text-destructive">{t('app.loadError')}</p>}
          {ready && loaded && !loadError && (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="emoji">{t('trips.emoji')}</Label>
                  <Input
                    id="emoji"
                    value={emoji}
                    onChange={(e) => setEmoji(e.target.value)}
                    className="w-16 text-center"
                    maxLength={2}
                  />
                </div>
                <div className="flex flex-1 flex-col gap-1.5">
                  <Label htmlFor="name">{t('trips.name')}</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('trips.namePlaceholder')}
                  />
                </div>
              </div>
              <div className="flex gap-3">
                {/* min-w-0 overrides the flex item's default min-width:auto, which
                    otherwise keeps it from shrinking below the native date
                    input's intrinsic width — without it, two side-by-side date
                    fields push the row wider than a mobile screen. */}
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <Label htmlFor="start">{t('trips.startDate')}</Label>
                  <Input id="start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <Label htmlFor="end">{t('trips.endDate')}</Label>
                  <Input id="end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>
              </div>
              <TripParticipantsField participants={participants} traveller={traveller} onChange={setTraveller} />
              {error && <p className="text-destructive text-sm">{error}</p>}
              <div className="flex gap-2">
                <Button type="submit" disabled={busy} className="flex-1">
                  {busy ? t('form.saving') : t('trips.save')}
                </Button>
                <Button type="button" variant="destructive" disabled={busy} onClick={() => void handleDelete()}>
                  {busy ? t('form.deleting') : t('trips.delete')}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
      <AlertDialog open={askingSplits} onOpenChange={setAskingSplits}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('trips.splitTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {traveller ? t('trips.splitSolo', { name: traveller }) : t('trips.splitShared')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="ghost">{t('trips.splitCancel')}</AlertDialogCancel>
            <AlertDialogAction variant="outline" onClick={() => void save(false)}>
              {t('trips.splitKeep')}
            </AlertDialogAction>
            <AlertDialogAction onClick={() => void save(true)}>{t('trips.splitUpdate')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
