import { todayIso } from './dates'
import type { Plant, Reminder } from '../types'

export type ShelfFilter = 'all' | 'care' | 'shade' | 'variegated'

export function nearestReminder(plantId: string, reminders: Reminder[]): Reminder | undefined {
  return reminders
    .filter((reminder) => reminder.plantId === plantId)
    .sort((a, b) => a.nextDue.localeCompare(b.nextDue))[0]
}

export function plantNeedsCare(plantId: string, reminders: Reminder[], today = todayIso()): boolean {
  return reminders.some((reminder) => reminder.plantId === plantId && reminder.nextDue <= today)
}

export function filterPlants(
  plants: Plant[],
  reminders: Reminder[],
  query: string,
  filter: ShelfFilter,
): Plant[] {
  const needle = query.trim().toLocaleLowerCase('ru')
  return plants.filter((plant) => {
    const matchesQuery =
      !needle ||
      plant.name.toLocaleLowerCase('ru').includes(needle) ||
      plant.cultivar.toLocaleLowerCase('ru').includes(needle)
    if (!matchesQuery) return false
    if (filter === 'care') return plantNeedsCare(plant.id, reminders)
    if (filter === 'shade') return plant.shadeTolerant
    if (filter === 'variegated') return plant.variegated
    return true
  })
}
