import { ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { PlantPhoto } from '../components/PlantPhoto'
import { ConfirmDialog, GhostButton, Screen } from '../components/ui'
import { useAppState } from '../context/AppState'
import { formatRuDate, formatRuDateTime, relativeDueLabel, todayIso } from '../lib/dates'
import { plantingSystemLabel, reminderKindLabel } from '../lib/labels'
import type { HistoryEvent, Plant, Reminder } from '../types'

export function PlantDetailScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { repo, refresh } = useAppState()
  const [plant, setPlant] = useState<Plant | null>(null)
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [history, setHistory] = useState<HistoryEvent[]>([])
  const [confirmOpen, setConfirmOpen] = useState(false)

  useEffect(() => {
    if (!id) return
    void Promise.all([repo.getPlant(id), repo.listReminders(id), repo.listHistory(id)]).then(
      ([nextPlant, nextReminders, nextHistory]) => {
        setPlant(nextPlant ?? null)
        setReminders(nextReminders)
        setHistory(nextHistory)
      },
    )
  }, [id, repo])

  if (!plant) {
    return (
      <Screen>
        <p className="safe-top pt-6 text-muted">Растение не найдено.</p>
      </Screen>
    )
  }

  const currentPlant = plant

  async function removePlant() {
    await repo.deletePlant(currentPlant.id)
    await refresh()
    navigate('/')
  }

  return (
    <div className="mx-auto min-h-dvh w-full max-w-lg bg-bg pb-10">
      <div className="relative h-72 overflow-hidden">
        <PlantPhoto photoId={plant.photoId} alt={plant.name} bleed />
        <div className="safe-top absolute inset-x-0 top-0 flex items-center justify-between px-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="pressable rounded-full bg-card/90 p-2 text-primary shadow-[var(--shadow-card)]"
            aria-label="Назад"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => navigate(`/plants/${plant.id}/edit`)}
              className="pressable rounded-full bg-card/90 p-2 text-primary shadow-[var(--shadow-card)]"
              aria-label="Изменить"
            >
              <Pencil size={18} />
            </button>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="pressable rounded-full bg-card/90 p-2 text-warm shadow-[var(--shadow-card)]"
              aria-label="Удалить"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>
      </div>

      <div className="-mt-8 rounded-t-[32px] bg-bg px-4 pt-5">
        <h1 className="text-[28px] font-semibold">{plant.name}</h1>
        {plant.cultivar && <p className="text-muted">{plant.cultivar}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-chip px-3 py-1 text-sm text-primary">
            {plantingSystemLabel(plant.plantingSystem)}
          </span>
          {plant.shadeTolerant && (
            <span className="rounded-full bg-chip px-3 py-1 text-sm text-primary">Теневыносливое</span>
          )}
          {plant.variegated && (
            <span className="rounded-full bg-chip px-3 py-1 text-sm text-primary">Вариегатное</span>
          )}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <Meta label="Куплено" value={plant.purchaseDate ? formatRuDate(plant.purchaseDate) : '—'} />
          <Meta
            label="Горшок"
            value={plant.potVolumeLiters != null ? `${plant.potVolumeLiters} л` : '—'}
          />
          <Meta label="Грунт" value={plant.soil || '—'} />
        </div>

        {plant.notes && (
          <div className="mt-4 rounded-3xl bg-card p-4 shadow-[var(--shadow-card)]">
            <p className="text-sm text-muted">Заметки</p>
            <p className="mt-1 text-sm leading-6">{plant.notes}</p>
          </div>
        )}

        <section className="mt-6">
          <h2 className="mb-2 text-sm font-medium text-muted">Напоминания</h2>
          <div className="space-y-2">
            {reminders.length === 0 && (
              <p className="rounded-3xl bg-card p-4 text-sm text-muted">Напоминаний пока нет.</p>
            )}
            {reminders.map((reminder) => (
              <div key={reminder.id} className="rounded-3xl bg-card p-4 shadow-[var(--shadow-card)]">
                <p className="font-medium">{reminderKindLabel(reminder.kind)}</p>
                <p className="text-sm text-muted">
                  {reminder.periodicity.type === 'interval'
                    ? `Каждые ${reminder.periodicity.days} дн.`
                    : `Дата: ${formatRuDate(reminder.periodicity.date)}`}
                </p>
                <p className={`text-sm ${reminder.nextDue <= todayIso() ? 'text-warm' : 'text-muted'}`}>
                  {relativeDueLabel(reminder.nextDue)}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-6">
          <h2 className="mb-2 text-sm font-medium text-muted">Журнал</h2>
          <div className="space-y-2">
            {history.length === 0 && (
              <p className="rounded-3xl bg-card p-4 text-sm text-muted">Записей ещё нет.</p>
            )}
            {history.map((event) => (
              <div key={event.id} className="rounded-3xl bg-card p-4 shadow-[var(--shadow-card)]">
                <p className="font-medium">
                  {event.kind === 'created'
                    ? 'Добавлено'
                    : event.kind === 'note'
                      ? 'Заметка'
                      : reminderKindLabel(event.kind)}
                </p>
                <p className="text-sm text-muted">{formatRuDateTime(event.completedAt)}</p>
                {event.note && <p className="mt-1 text-sm">{event.note}</p>}
              </div>
            ))}
          </div>
        </section>

        <GhostButton className="mt-6 w-full" onClick={() => navigate(`/plants/${plant.id}/edit`)}>
          Изменить растение
        </GhostButton>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Удалить растение?"
        text="Карточка, фото, напоминания и журнал этого растения будут удалены с устройства."
        confirmLabel="Удалить"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => void removePlant()}
      />
    </div>
  )
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl bg-card p-4 shadow-[var(--shadow-card)]">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-sm">{value}</p>
    </div>
  )
}
