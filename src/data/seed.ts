import { addDays, todayIso } from '../lib/dates'
import { createId } from '../lib/ids'
import type { HistoryEvent, Plant, Reminder } from '../types'

export interface SeedBundle {
  plants: Plant[]
  reminders: Reminder[]
  history: HistoryEvent[]
}

export function createDemoSeed(now = new Date()): SeedBundle {
  const today = todayIso(now)
  const createdAt = now.toISOString()

  const monsteraId = createId()
  const calatheaId = createId()
  const alocasiaId = createId()

  const plants: Plant[] = [
    {
      id: monsteraId,
      name: 'Монстера',
      cultivar: 'Deliciosa',
      purchaseDate: addDays(today, -120),
      potVolumeLiters: 3,
      soil: 'Ароидный грунт с корой',
      plantingSystem: 'pot',
      shadeTolerant: false,
      variegated: false,
      notes: 'Демо-растение. Можно удалить вместе с остальными примерами.',
      photoId: null,
      isDemo: true,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: calatheaId,
      name: 'Калатея',
      cultivar: 'Orbifolia',
      purchaseDate: addDays(today, -40),
      potVolumeLiters: 1.5,
      soil: 'Влагоёмкий рыхлый грунт',
      plantingSystem: 'wick',
      shadeTolerant: true,
      variegated: false,
      notes: 'Любит мягкую воду и влажный воздух.',
      photoId: null,
      isDemo: true,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: alocasiaId,
      name: 'Алоказия',
      cultivar: 'Polly Variegata',
      purchaseDate: addDays(today, -18),
      potVolumeLiters: 2,
      soil: 'Кора, перлит, мох',
      plantingSystem: 'closed',
      shadeTolerant: false,
      variegated: true,
      notes: 'Беречь от сквозняка.',
      photoId: null,
      isDemo: true,
      createdAt,
      updatedAt: createdAt,
    },
  ]

  const reminders: Reminder[] = [
    reminder(monsteraId, 'water_check', today, 7, createdAt),
    reminder(monsteraId, 'fertilize', addDays(today, 5), 21, createdAt),
    reminder(calatheaId, 'water_check', addDays(today, -1), 4, createdAt),
    reminder(calatheaId, 'treat', addDays(today, 2), 30, createdAt),
    reminder(alocasiaId, 'water_check', addDays(today, 3), 5, createdAt),
    reminder(alocasiaId, 'repot', addDays(today, 6), 365, createdAt),
  ]

  const history: HistoryEvent[] = [
    {
      id: createId(),
      plantId: monsteraId,
      kind: 'created',
      completedAt: createdAt,
      note: 'Растение добавлено на полку',
      reminderId: null,
    },
    {
      id: createId(),
      plantId: calatheaId,
      kind: 'water_check',
      completedAt: new Date(now.getTime() - 4 * 86_400_000).toISOString(),
      note: 'Проверка полива',
      reminderId: null,
    },
  ]

  return { plants, reminders, history }
}

function reminder(
  plantId: string,
  kind: Reminder['kind'],
  nextDue: string,
  days: number,
  createdAt: string,
): Reminder {
  return {
    id: createId(),
    plantId,
    kind,
    periodicity: { type: 'interval', days },
    nextDue,
    createdAt,
  }
}
