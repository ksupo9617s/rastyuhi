export type PlantingSystem = 'pot' | 'wick' | 'closed' | 'moss'

export type ReminderKind = 'water_check' | 'fertilize' | 'treat' | 'repot'

export type Periodicity =
  | { type: 'interval'; days: number }
  | { type: 'date'; date: string }

export interface Plant {
  id: string
  name: string
  cultivar: string
  purchaseDate: string
  potVolumeLiters: number | null
  soil: string
  plantingSystem: PlantingSystem
  shadeTolerant: boolean
  variegated: boolean
  notes: string
  photoId: string | null
  isDemo: boolean
  createdAt: string
  updatedAt: string
}

export interface PlantPhoto {
  id: string
  blob: Blob
  mimeType: string
  createdAt: string
}

export interface Reminder {
  id: string
  plantId: string
  kind: ReminderKind
  periodicity: Periodicity
  nextDue: string
  createdAt: string
}

export interface HistoryEvent {
  id: string
  plantId: string
  kind: ReminderKind | 'created' | 'note'
  completedAt: string
  note: string
  reminderId: string | null
}

export interface UiPrefs {
  shelfView: 'grid' | 'list'
}

export interface Profile {
  id: string
  displayName: string
  bio: string
  avatarUrl: string | null
  role: 'user' | 'admin'
  isBanned: boolean
}

export interface PlantDraft {
  name: string
  cultivar: string
  purchaseDate: string
  potVolumeLiters: string
  soil: string
  plantingSystem: PlantingSystem
  shadeTolerant: boolean
  variegated: boolean
  notes: string
  photoFile: File | null
  photoPreview: string | null
  removePhoto: boolean
  reminders: ReminderDraft[]
}

export interface ReminderDraft {
  kind: ReminderKind
  enabled: boolean
  mode: 'interval' | 'date'
  days: number
  date: string
}

export const PLANTING_SYSTEMS: { id: PlantingSystem; label: string }[] = [
  { id: 'pot', label: 'Обычный горшок' },
  { id: 'wick', label: 'Фитиль' },
  { id: 'closed', label: 'Закрытая система' },
  { id: 'moss', label: 'Мох' },
]

export const REMINDER_KINDS: { id: ReminderKind; label: string }[] = [
  { id: 'water_check', label: 'Проверка полива' },
  { id: 'fertilize', label: 'Подкормка' },
  { id: 'treat', label: 'Обработка' },
  { id: 'repot', label: 'Пересадка' },
]

export const DEFAULT_REMINDER_DAYS: Record<ReminderKind, number> = {
  water_check: 4,
  fertilize: 21,
  treat: 30,
  repot: 365,
}
