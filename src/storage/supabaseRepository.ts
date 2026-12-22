import { addDays, todayIso } from '../lib/dates'
import { createId } from '../lib/ids'
import { supabase } from '../lib/supabase'
import { createDemoSeed } from '../data/seed'
import type {
  HistoryEvent,
  Plant,
  PlantPhoto,
  PlantingSystem,
  Profile,
  Reminder,
  ReminderKind,
  UiPrefs,
} from '../types'
import { readLocalPrefs, writeLocalPrefs } from './prefs'
import type { PlantRepository } from './repository'

interface PlantRow {
  id: string
  name: string
  cultivar: string
  purchase_date: string | null
  pot_volume_liters: number | null
  soil: string
  planting_system: PlantingSystem
  shade_tolerant: boolean
  variegated: boolean
  notes: string
  photo_path: string | null
  is_demo: boolean
  created_at: string
  updated_at: string
}

interface ReminderRow {
  id: string
  plant_id: string
  kind: ReminderKind
  periodicity_type: 'interval' | 'date'
  interval_days: number | null
  due_date: string | null
  next_due: string
  created_at: string
}

interface CareLogRow {
  id: string
  plant_id: string
  kind: HistoryEvent['kind']
  completed_at: string
  note: string
  reminder_id: string | null
}

export class SupabasePlantRepository implements PlantRepository {
  private readonly userId: string

  constructor(userId: string) {
    this.userId = userId
  }

  async init(): Promise<void> {
    this.requireClient()
  }

  async listPlants(): Promise<Plant[]> {
    const { data, error } = await this.requireClient()
      .from('user_plants')
      .select('*')
      .eq('user_id', this.userId)
      .order('name')
    if (error) throw error
    return (data as PlantRow[]).map(mapPlant)
  }

  async getPlant(id: string): Promise<Plant | undefined> {
    const { data, error } = await this.requireClient()
      .from('user_plants')
      .select('*')
      .eq('user_id', this.userId)
      .eq('id', id)
      .maybeSingle()
    if (error) throw error
    return data ? mapPlant(data as PlantRow) : undefined
  }

  async savePlant(plant: Plant): Promise<void> {
    const { error } = await this.requireClient().from('user_plants').upsert({
      id: plant.id,
      user_id: this.userId,
      name: plant.name,
      cultivar: plant.cultivar,
      purchase_date: plant.purchaseDate || null,
      pot_volume_liters: plant.potVolumeLiters,
      soil: plant.soil,
      planting_system: plant.plantingSystem,
      shade_tolerant: plant.shadeTolerant,
      variegated: plant.variegated,
      notes: plant.notes,
      photo_path: plant.photoId,
      is_demo: plant.isDemo,
      created_at: plant.createdAt,
      updated_at: plant.updatedAt,
    })
    if (error) throw error
  }

  async deletePlant(id: string): Promise<void> {
    const plant = await this.getPlant(id)
    if (plant?.photoId) {
      await this.deletePhoto(plant.photoId)
    }
    const { error } = await this.requireClient()
      .from('user_plants')
      .delete()
      .eq('user_id', this.userId)
      .eq('id', id)
    if (error) throw error
  }

  async getPhoto(id: string): Promise<PlantPhoto | undefined> {
    const { data, error } = await this.requireClient().storage.from('plant-photos').download(id)
    if (error || !data) return undefined
    return {
      id,
      blob: data,
      mimeType: data.type || 'image/jpeg',
      createdAt: new Date().toISOString(),
    }
  }

  async savePhoto(photo: PlantPhoto): Promise<string> {
    const path = photo.id.includes('/') ? photo.id : `${this.userId}/${photo.id}.jpg`
    const { error } = await this.requireClient()
      .storage.from('plant-photos')
      .upload(path, photo.blob, { contentType: photo.mimeType || 'image/jpeg', upsert: true })
    if (error) throw error
    return path
  }

  async deletePhoto(id: string): Promise<void> {
    const { error } = await this.requireClient().storage.from('plant-photos').remove([id])
    if (error) throw error
  }

  async listReminders(plantId?: string): Promise<Reminder[]> {
    let query = this.requireClient().from('plant_reminders').select('*').eq('user_id', this.userId)
    if (plantId) query = query.eq('plant_id', plantId)
    const { data, error } = await query.order('next_due')
    if (error) throw error
    return (data as ReminderRow[]).map(mapReminder)
  }

  async saveReminder(reminder: Reminder): Promise<void> {
    const { error } = await this.requireClient().from('plant_reminders').upsert({
      id: reminder.id,
      user_id: this.userId,
      plant_id: reminder.plantId,
      kind: reminder.kind,
      periodicity_type: reminder.periodicity.type,
      interval_days: reminder.periodicity.type === 'interval' ? reminder.periodicity.days : null,
      due_date: reminder.periodicity.type === 'date' ? reminder.periodicity.date : null,
      next_due: reminder.nextDue,
      created_at: reminder.createdAt,
    })
    if (error) throw error
  }

  async deleteReminder(id: string): Promise<void> {
    const { error } = await this.requireClient()
      .from('plant_reminders')
      .delete()
      .eq('user_id', this.userId)
      .eq('id', id)
    if (error) throw error
  }

  async replacePlantReminders(plantId: string, reminders: Reminder[]): Promise<void> {
    const { error } = await this.requireClient()
      .from('plant_reminders')
      .delete()
      .eq('user_id', this.userId)
      .eq('plant_id', plantId)
    if (error) throw error
    for (const reminder of reminders) {
      await this.saveReminder(reminder)
    }
  }

  async listHistory(plantId: string): Promise<HistoryEvent[]> {
    const { data, error } = await this.requireClient()
      .from('care_logs')
      .select('*')
      .eq('user_id', this.userId)
      .eq('plant_id', plantId)
      .order('completed_at', { ascending: false })
    if (error) throw error
    return (data as CareLogRow[]).map(mapHistory)
  }

  async addHistory(event: HistoryEvent): Promise<void> {
    const { error } = await this.requireClient().from('care_logs').insert({
      id: event.id,
      user_id: this.userId,
      plant_id: event.plantId,
      kind: event.kind,
      completed_at: event.completedAt,
      note: event.note,
      reminder_id: event.reminderId,
    })
    if (error) throw error
  }

  async completeReminder(reminderId: string, completedAt = new Date()): Promise<void> {
    const reminders = await this.listReminders()
    const reminder = reminders.find((item) => item.id === reminderId)
    if (!reminder) return
    await this.addHistory({
      id: createId(),
      plantId: reminder.plantId,
      kind: reminder.kind,
      completedAt: completedAt.toISOString(),
      note: '',
      reminderId: reminder.id,
    })
    if (reminder.periodicity.type === 'interval') {
      const today = todayIso(completedAt)
      const base = reminder.nextDue > today ? reminder.nextDue : today
      await this.saveReminder({
        ...reminder,
        nextDue: addDays(base, reminder.periodicity.days),
      })
      return
    }
    await this.deleteReminder(reminder.id)
  }

  async seedDemoIfNeeded(): Promise<void> {
    const key = `green-house.seeded.${this.userId}`
    if (localStorage.getItem(key) === '1') return
    const plants = await this.listPlants()
    if (plants.length === 0) {
      const seed = createDemoSeed()
      for (const plant of seed.plants) await this.savePlant(plant)
      for (const reminder of seed.reminders) await this.saveReminder(reminder)
      for (const event of seed.history) await this.addHistory(event)
    }
    localStorage.setItem(key, '1')
  }

  async clearDemo(): Promise<number> {
    const plants = await this.listPlants()
    const demo = plants.filter((plant) => plant.isDemo)
    for (const plant of demo) await this.deletePlant(plant.id)
    return demo.length
  }

  async hasDemo(): Promise<boolean> {
    const plants = await this.listPlants()
    return plants.some((plant) => plant.isDemo)
  }

  async getPrefs(): Promise<UiPrefs> {
    return readLocalPrefs()
  }

  async setPrefs(prefs: UiPrefs): Promise<void> {
    writeLocalPrefs(prefs)
  }

  async getStats(): Promise<{ plantCount: number; completedCount: number }> {
    const plants = await this.listPlants()
    const { count, error } = await this.requireClient()
      .from('care_logs')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', this.userId)
      .neq('kind', 'created')
      .neq('kind', 'note')
    if (error) throw error
    return { plantCount: plants.length, completedCount: count ?? 0 }
  }

  async getProfile(): Promise<Profile> {
    const { data, error } = await this.requireClient()
      .from('profiles')
      .select('id, display_name, bio, avatar_url, role, is_banned')
      .eq('id', this.userId)
      .maybeSingle()
    if (error) throw error
    return {
      id: this.userId,
      displayName: data?.display_name ?? '',
      bio: data?.bio ?? '',
      avatarUrl: data?.avatar_url ?? null,
      role: data?.role === 'admin' ? 'admin' : 'user',
      isBanned: Boolean(data?.is_banned),
    }
  }

  async updateProfile(displayName: string, bio: string): Promise<void> {
    const { error } = await this.requireClient()
      .from('profiles')
      .update({ display_name: displayName, bio })
      .eq('id', this.userId)
    if (error) throw error
  }

  private requireClient() {
    if (!supabase) throw new Error('Supabase не настроен')
    return supabase
  }
}

function mapPlant(row: PlantRow): Plant {
  return {
    id: row.id,
    name: row.name,
    cultivar: row.cultivar ?? '',
    purchaseDate: row.purchase_date ?? '',
    potVolumeLiters: row.pot_volume_liters,
    soil: row.soil ?? '',
    plantingSystem: row.planting_system,
    shadeTolerant: row.shade_tolerant,
    variegated: row.variegated,
    notes: row.notes ?? '',
    photoId: row.photo_path,
    isDemo: row.is_demo,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function mapReminder(row: ReminderRow): Reminder {
  return {
    id: row.id,
    plantId: row.plant_id,
    kind: row.kind,
    periodicity:
      row.periodicity_type === 'interval'
        ? { type: 'interval', days: row.interval_days ?? 1 }
        : { type: 'date', date: row.due_date ?? row.next_due },
    nextDue: row.next_due,
    createdAt: row.created_at,
  }
}

function mapHistory(row: CareLogRow): HistoryEvent {
  return {
    id: row.id,
    plantId: row.plant_id,
    kind: row.kind,
    completedAt: row.completed_at,
    note: row.note ?? '',
    reminderId: row.reminder_id,
  }
}
