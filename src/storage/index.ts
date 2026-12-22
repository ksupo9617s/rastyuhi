import { IndexedDbPlantRepository } from './indexedDbRepository'
import type { PlantRepository } from './repository'

export type { PlantRepository } from './repository'

export function createPlantRepository(): PlantRepository {
  return new IndexedDbPlantRepository()
}
