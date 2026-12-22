import { Check } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { EmptyTasksArt } from '../components/illustrations'
import { Card, Screen } from '../components/ui'
import { useAppState } from '../context/AppState'
import { addDays, dayNumber, relativeDueLabel, todayIso, weekdayShort } from '../lib/dates'
import { reminderKindLabel } from '../lib/labels'
import type { Plant, Reminder } from '../types'

export function TodayScreen() {
  const navigate = useNavigate()
  const { plants, reminders, repo, refresh } = useAppState()
  const [doneIds, setDoneIds] = useState<string[]>([])
  const [notice, setNotice] = useState<string | null>(null)
  const today = todayIso()
  const week = Array.from({ length: 7 }, (_, index) => addDays(today, index))

  const plantMap = useMemo(() => new Map(plants.map((plant) => [plant.id, plant])), [plants])

  const overdue = reminders.filter((item) => item.nextDue < today)
  const dueToday = reminders.filter((item) => item.nextDue === today)
  const upcoming = reminders.filter((item) => item.nextDue > today && item.nextDue <= addDays(today, 7))
  const nothingToday = overdue.length === 0 && dueToday.length === 0

  async function markDone(reminder: Reminder) {
    setDoneIds((current) => [...current, reminder.id])
    await repo.completeReminder(reminder.id)
    await refresh()
    setNotice('Записано в журнал')
    window.setTimeout(() => setNotice(null), 1800)
  }

  return (
    <Screen>
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {week.map((day) => {
          const count = reminders.filter((item) => item.nextDue === day).length
          const isToday = day === today
          return (
            <div
              key={day}
              className={`min-w-[52px] rounded-2xl px-2 py-2 text-center ${
                isToday ? 'bg-primary text-card' : 'bg-card text-ink shadow-[var(--shadow-card)]'
              }`}
            >
              <div className={`text-[11px] ${isToday ? 'text-card/80' : 'text-muted'}`}>
                {weekdayShort(day)}
              </div>
              <div className="text-base font-semibold">{dayNumber(day)}</div>
              <div className={`mx-auto mt-1 h-1.5 w-1.5 rounded-full ${count ? (isToday ? 'bg-card' : 'bg-warm') : 'bg-transparent'}`} />
            </div>
          )
        })}
      </div>

      {notice && (
        <div className="pointer-events-none fixed inset-x-0 top-[max(16px,env(safe-area-inset-top))] z-40 flex justify-center px-4">
          <p className="animate-pop rounded-2xl bg-primary px-4 py-3 text-center text-sm text-card shadow-[var(--shadow-soft)]">
            {notice}
          </p>
        </div>
      )}

      {nothingToday && (
        <div className="mb-5 rounded-3xl bg-card px-5 py-8 text-center shadow-[var(--shadow-card)]">
          <EmptyTasksArt className="mx-auto h-40 w-52" />
          <h2 className="mt-1 text-lg font-semibold">На сегодня всё полито</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Просроченных дел и задач на сегодня нет. Можно просто заглянуть к растениям.
          </p>
        </div>
      )}

      <TaskGroup title="Просрочено" items={overdue} plants={plantMap} doneIds={doneIds} onDone={markDone} onOpen={navigate} warm />
      <TaskGroup title="Сегодня" items={dueToday} plants={plantMap} doneIds={doneIds} onDone={markDone} onOpen={navigate} />
      <TaskGroup title="Ближайшие 7 дней" items={upcoming} plants={plantMap} doneIds={doneIds} onDone={markDone} onOpen={navigate} />
    </Screen>
  )
}

function TaskGroup({
  title,
  items,
  plants,
  doneIds,
  onDone,
  onOpen,
  warm,
}: {
  title: string
  items: Reminder[]
  plants: Map<string, Plant>
  doneIds: string[]
  onDone: (reminder: Reminder) => Promise<void>
  onOpen: (path: string) => void
  warm?: boolean
}) {
  if (items.length === 0) return null
  return (
    <section className="mb-5">
      <h2 className={`mb-2 px-1 text-sm font-medium ${warm ? 'text-warm' : 'text-muted'}`}>{title}</h2>
      <div className="space-y-2">
        {items.map((reminder) => {
          const plant = plants.get(reminder.plantId)
          const done = doneIds.includes(reminder.id)
          return (
            <Card key={reminder.id} className="flex items-center gap-3 p-3">
              <button
                type="button"
                className="min-w-0 flex-1 text-left"
                onClick={() => plant && onOpen(`/plants/${plant.id}`)}
              >
                <p className="truncate font-medium">{plant?.name ?? 'Растение'}</p>
                <p className="text-sm text-muted">{reminderKindLabel(reminder.kind)}</p>
                <p className={`text-xs ${warm ? 'text-warm' : 'text-muted'}`}>
                  {relativeDueLabel(reminder.nextDue)}
                </p>
              </button>
              <button
                type="button"
                onClick={() => void onDone(reminder)}
                className={`pressable inline-flex items-center gap-1 rounded-2xl px-3 py-2 text-sm ${
                  done ? 'animate-pop bg-primary text-card' : 'bg-chip text-primary'
                }`}
              >
                <Check size={16} />
                Сделано
              </button>
            </Card>
          )
        })}
      </div>
    </section>
  )
}
