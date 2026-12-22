import type {
  HistoryEvent,
  Plant,
  PlantPhoto,
  Reminder,
  UiPrefs,
} from '../types'

export interface PlantRepository {
  init(): Promise<void>
  listPlants(): Promise<Plant[]>
  getPlant(id: string): Promise<Plant | undefined>
  savePlant(plant: Plant): Promise<void>
  deletePlant(id: string): Promise<void>
  getPhoto(id: string): Promise<PlantPhoto | undefined>
  savePhoto(photo: PlantPhoto): Promise<string>
  deletePhoto(id: string): Promise<void>
  listReminders(plantId?: string): Promise<Reminder[]>
  saveReminder(reminder: Reminder): Promise<void>
  deleteReminder(id: string): Promise<void>
  replacePlantReminders(plantId: string, reminders: Reminder[]): Promise<void>
  listHistory(plantId: string): Promise<HistoryEvent[]>
  addHistory(event: HistoryEvent): Promise<void>
  completeReminder(reminderId: string, completedAt?: Date): Promise<void>
  seedDemoIfNeeded(): Promise<void>
  clearDemo(): Promise<number>
  hasDemo(): Promise<boolean>
  getPrefs(): Promise<UiPrefs>
  setPrefs(prefs: UiPrefs): Promise<void>
  getStats(): Promise<{ plantCount: number; completedCount: number }>
}
