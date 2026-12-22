import { useNavigate } from 'react-router-dom'
import { relativeDueLabel, todayIso } from '../lib/dates'
import { plantingSystemLabel } from '../lib/labels'
import type { Plant, Reminder } from '../types'
import { PlantPhoto } from './PlantPhoto'

export function PlantCard({
  plant,
  reminder,
  view,
}: {
  plant: Plant
  reminder?: Reminder
  view: 'grid' | 'list'
}) {
  const navigate = useNavigate()

  if (view === 'list') {
    return (
      <button
        type="button"
        onClick={() => navigate(`/plants/${plant.id}`)}
        className="pressable flex w-full items-center gap-3 rounded-3xl bg-card p-3 text-left shadow-[var(--shadow-card)]"
      >
        <div className="h-16 w-16 overflow-hidden rounded-2xl">
          <PlantPhoto photoId={plant.photoId} alt={plant.name} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-[16px] font-semibold">{plant.name}</h3>
            {reminder && (
              <span className={`shrink-0 text-xs ${reminder.nextDue <= todayIso() ? 'text-warm' : 'text-muted'}`}>
                {relativeDueLabel(reminder.nextDue)}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-sm text-muted">{plantingSystemLabel(plant.plantingSystem)}</p>
          <Badges plant={plant} />
        </div>
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={() => navigate(`/plants/${plant.id}`)}
      className="pressable overflow-hidden rounded-3xl bg-card text-left shadow-[var(--shadow-card)]"
    >
      <div className="aspect-[4/5] overflow-hidden">
        <PlantPhoto photoId={plant.photoId} alt={plant.name} />
      </div>
      <div className="space-y-2 p-3">
        <h3 className="truncate text-[16px] font-semibold">{plant.name}</h3>
        <p className="text-sm text-muted">{plantingSystemLabel(plant.plantingSystem)}</p>
        <Badges plant={plant} />
        {reminder && (
          <p className={`text-xs ${reminder.nextDue <= todayIso() ? 'text-warm' : 'text-muted'}`}>
            {relativeDueLabel(reminder.nextDue)}
          </p>
        )}
      </div>
    </button>
  )
}

function Badges({ plant }: { plant: Plant }) {
  if (!plant.shadeTolerant && !plant.variegated) return null
  return (
    <div className="mt-1 flex flex-wrap gap-1.5">
      {plant.shadeTolerant && (
        <span className="rounded-full bg-chip px-2 py-0.5 text-[11px] text-primary">Тень</span>
      )}
      {plant.variegated && (
        <span className="rounded-full bg-chip px-2 py-0.5 text-[11px] text-primary">Вариегат</span>
      )}
    </div>
  )
}
