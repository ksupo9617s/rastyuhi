import { addDays, todayIso } from '../lib/dates'
import { createId } from '../lib/ids'
import { createDemoSeed } from '../data/seed'
import type { HistoryEvent, Plant, PlantPhoto, Reminder, UiPrefs } from '../types'
import {
  deleteValue,
  getAll,
  getAllByIndex,
  getByKey,
  openDatabase,
  putValue,
  STORES,
  transactionDone,
  withStore,
} from './idb'
import { readLocalPrefs, writeLocalPrefs } from './prefs'
import type { PlantRepository } from './repository'

interface MetaRecord {
  key: string
  value: unknown
}

export class IndexedDbPlantRepository implements PlantRepository {
  private db: IDBDatabase | null = null
  private seedPromise: Promise<void> | null = null

  async init(): Promise<void> {
    this.db = await openDatabase()
  }

  async listPlants(): Promise<Plant[]> {
    const plants = await withStore(this.requireDb(), STORES.plants, 'readonly', (store) =>
      getAll<Plant>(store),
    )
    return plants.sort((a, b) => a.name.localeCompare(b.name, 'ru'))
  }

  async getPlant(id: string): Promise<Plant | undefined> {
    return withStore(this.requireDb(), STORES.plants, 'readonly', (store) => getByKey<Plant>(store, id))
  }

  async savePlant(plant: Plant): Promise<void> {
    await withStore(this.requireDb(), STORES.plants, 'readwrite', (store) => putValue(store, plant))
  }

  async deletePlant(id: string): Promise<void> {
    const db = this.requireDb()
    const plant = await this.getPlant(id)
    const reminders = await this.listReminders(id)
    const history = await this.listHistory(id)
    const tx = db.transaction(
      [STORES.plants, STORES.photos, STORES.reminders, STORES.history],
      'readwrite',
    )
    tx.objectStore(STORES.plants).delete(id)
    if (plant?.photoId) {
      tx.objectStore(STORES.photos).delete(plant.photoId)
    }
    for (const reminder of reminders) {
      tx.objectStore(STORES.reminders).delete(reminder.id)
    }
    for (const event of history) {
      tx.objectStore(STORES.history).delete(event.id)
    }
    await transactionDone(tx)
  }

  async getPhoto(id: string): Promise<PlantPhoto | undefined> {
    return withStore(this.requireDb(), STORES.photos, 'readonly', (store) =>
      getByKey<PlantPhoto>(store, id),
    )
  }

  async savePhoto(photo: PlantPhoto): Promise<string> {
    await withStore(this.requireDb(), STORES.photos, 'readwrite', (store) => putValue(store, photo))
    return photo.id
  }

  async deletePhoto(id: string): Promise<void> {
    await withStore(this.requireDb(), STORES.photos, 'readwrite', (store) => deleteValue(store, id))
  }

  async listReminders(plantId?: string): Promise<Reminder[]> {
    const reminders = await withStore(this.requireDb(), STORES.reminders, 'readonly', (store) => {
      if (plantId) return getAllByIndex<Reminder>(store, 'plantId', plantId)
      return getAll<Reminder>(store)
    })
    return reminders.sort((a, b) => a.nextDue.localeCompare(b.nextDue))
  }

  async saveReminder(reminder: Reminder): Promise<void> {
    await withStore(this.requireDb(), STORES.reminders, 'readwrite', (store) => putValue(store, reminder))
  }

  async deleteReminder(id: string): Promise<void> {
    await withStore(this.requireDb(), STORES.reminders, 'readwrite', (store) => deleteValue(store, id))
  }

  async replacePlantReminders(plantId: string, reminders: Reminder[]): Promise<void> {
    const existing = await this.listReminders(plantId)
    const db = this.requireDb()
    const tx = db.transaction(STORES.reminders, 'readwrite')
    const store = tx.objectStore(STORES.reminders)
    for (const reminder of existing) {
      store.delete(reminder.id)
    }
    for (const reminder of reminders) {
      store.put(reminder)
    }
    await transactionDone(tx)
  }

  async listHistory(plantId: string): Promise<HistoryEvent[]> {
    const events = await withStore(this.requireDb(), STORES.history, 'readonly', (store) =>
      getAllByIndex<HistoryEvent>(store, 'plantId', plantId),
    )
    return events.sort((a, b) => b.completedAt.localeCompare(a.completedAt))
  }

  async addHistory(event: HistoryEvent): Promise<void> {
    await withStore(this.requireDb(), STORES.history, 'readwrite', (store) => putValue(store, event))
  }

  async completeReminder(reminderId: string, completedAt = new Date()): Promise<void> {
    const reminder = await withStore(this.requireDb(), STORES.reminders, 'readonly', (store) =>
      getByKey<Reminder>(store, reminderId),
    )
    if (!reminder) return

    const event: HistoryEvent = {
      id: createId(),
      plantId: reminder.plantId,
      kind: reminder.kind,
      completedAt: completedAt.toISOString(),
      note: '',
      reminderId: reminder.id,
    }
    await this.addHistory(event)

    if (reminder.periodicity.type === 'interval') {
      const today = todayIso(completedAt)
      const base = reminder.nextDue > today ? reminder.nextDue : today
      const nextDue = addDays(base, reminder.periodicity.days)
      await this.saveReminder({ ...reminder, nextDue })
      return
    }

    await this.deleteReminder(reminder.id)
  }

  async seedDemoIfNeeded(): Promise<void> {
    if (!this.seedPromise) {
      this.seedPromise = this.seedDemoOnce()
    }
    await this.seedPromise
  }

  private async seedDemoOnce(): Promise<void> {
    const seeded = await this.getMeta<boolean>('seeded')
    if (seeded) return
    await this.setMeta('seeded', true)
    const plants = await this.listPlants()
    if (plants.length === 0) {
      const seed = createDemoSeed()
      for (const plant of seed.plants) await this.savePlant(plant)
      for (const reminder of seed.reminders) await this.saveReminder(reminder)
      for (const event of seed.history) await this.addHistory(event)
    }
  }

  async clearDemo(): Promise<number> {
    const plants = await this.listPlants()
    const demo = plants.filter((plant) => plant.isDemo)
    for (const plant of demo) {
      await this.deletePlant(plant.id)
    }
    return demo.length
  }

  async hasDemo(): Promise<boolean> {
    const plants = await this.listPlants()
    return plants.some((plant) => plant.isDemo)
  }

  async getStats(): Promise<{ plantCount: number; completedCount: number }> {
    const plants = await this.listPlants()
    let completedCount = 0
    for (const plant of plants) {
      const history = await this.listHistory(plant.id)
      completedCount += history.filter((event) => event.kind !== 'created' && event.kind !== 'note').length
    }
    return { plantCount: plants.length, completedCount }
  }

  async getPrefs(): Promise<UiPrefs> {
    return readLocalPrefs()
  }

  async setPrefs(prefs: UiPrefs): Promise<void> {
    writeLocalPrefs(prefs)
  }

  private async getMeta<T>(key: string): Promise<T | undefined> {
    const record = await withStore(this.requireDb(), STORES.meta, 'readonly', (store) =>
      getByKey<MetaRecord>(store, key),
    )
    return record?.value as T | undefined
  }

  private async setMeta(key: string, value: unknown): Promise<void> {
    await withStore(this.requireDb(), STORES.meta, 'readwrite', (store) =>
      putValue(store, { key, value }),
    )
  }

  private requireDb(): IDBDatabase {
    if (!this.db) {
      throw new Error('Хранилище ещё не готово')
    }
    return this.db
  }
}
