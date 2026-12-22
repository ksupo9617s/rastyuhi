import { IndexedDbPlantRepository } from './indexedDbRepository'
import type { PlantRepository } from './repository'
import { SupabasePlantRepository } from './supabaseRepository'

export type { PlantRepository } from './repository'
export { SupabasePlantRepository } from './supabaseRepository'

export function createPlantRepository(userId?: string | null): PlantRepository {
  if (userId) return new SupabasePlantRepository(userId)
  return new IndexedDbPlantRepository()
}
