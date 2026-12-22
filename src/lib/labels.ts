import type { PlantingSystem, ReminderKind } from '../types'
import { PLANTING_SYSTEMS, REMINDER_KINDS } from '../types'

export function plantingSystemLabel(value: PlantingSystem): string {
  return PLANTING_SYSTEMS.find((item) => item.id === value)?.label ?? value
}

export function reminderKindLabel(value: ReminderKind): string {
  return REMINDER_KINDS.find((item) => item.id === value)?.label ?? value
}
