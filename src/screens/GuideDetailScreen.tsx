import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { PrimaryButton, Screen } from '../components/ui'
import { useAppState } from '../context/AppState'
import { getReferencePlant } from '../data/reference'
import { addDays, todayIso } from '../lib/dates'
import { createId } from '../lib/ids'
import type { Plant, Reminder } from '../types'

export function GuideDetailScreen() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { repo, refresh } = useAppState()
  const plant = id ? getReferencePlant(id) : undefined
  const [saving, setSaving] = useState(false)

  if (!plant) {
    return (
      <Screen>
        <p className="text-muted">Такого растения нет в справочнике.</p>
      </Screen>
    )
  }

  async function addToShelf() {
    if (!plant) return
    setSaving(true)
    const now = new Date()
    const created: Plant = {
      id: createId(),
      name: plant.name,
      cultivar: '',
      purchaseDate: '',
      potVolumeLiters: null,
      soil: plant.soil,
      plantingSystem: 'pot',
      shadeTolerant: plant.shadeTolerant,
      variegated: false,
      notes: plant.blurb,
      photoId: null,
      isDemo: false,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    }
    const reminder: Reminder = {
      id: createId(),
      plantId: created.id,
      kind: 'water_check',
      periodicity: { type: 'interval', days: plant.wateringIntervalDays },
      nextDue: addDays(todayIso(now), plant.wateringIntervalDays),
      createdAt: now.toISOString(),
    }
    await repo.savePlant(created)
    await repo.saveReminder(reminder)
    await repo.addHistory({
      id: createId(),
      plantId: created.id,
      kind: 'created',
      completedAt: now.toISOString(),
      note: 'Добавлено из справочника',
      reminderId: null,
    })
    await refresh()
    navigate(`/plants/${created.id}`)
  }

  return (
    <Screen>
      <button
        type="button"
        onClick={() => navigate('/guide')}
        className="pressable mb-4 inline-flex items-center gap-2 text-sm text-primary"
      >
        <ArrowLeft size={16} />
        К справочнику
      </button>
      <div className="rounded-3xl bg-card p-5 shadow-[var(--shadow-card)]">
        <h2 className="text-2xl font-semibold">{plant.name}</h2>
        <p className="mt-1 text-sm text-muted">{plant.latin}</p>
        <p className="mt-3 text-sm leading-6">{plant.blurb}</p>
        <dl className="mt-5 space-y-3 text-sm leading-6">
          <Info label="Свет" value={plant.light} />
          <Info label="Полив" value={plant.watering} />
          <Info label="Грунт" value={plant.soil} />
          <Info label="Влажность" value={plant.humidity} />
          <Info label="Токсичность для животных" value={plant.toxicity} />
        </dl>
        <PrimaryButton className="mt-6 w-full" disabled={saving} onClick={() => void addToShelf()}>
          Добавить на мою полку
        </PrimaryButton>
      </div>
    </Screen>
  )
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted">{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}
