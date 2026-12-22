const DB_NAME = 'rastyuhi'
const DB_VERSION = 1

export const STORES = {
  plants: 'plants',
  photos: 'photos',
  reminders: 'reminders',
  history: 'history',
  meta: 'meta',
} as const

type StoreName = (typeof STORES)[keyof typeof STORES]

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('IndexedDB error'))
  })
}

export function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORES.plants)) {
        db.createObjectStore(STORES.plants, { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains(STORES.photos)) {
        db.createObjectStore(STORES.photos, { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains(STORES.reminders)) {
        const reminders = db.createObjectStore(STORES.reminders, { keyPath: 'id' })
        reminders.createIndex('plantId', 'plantId', { unique: false })
        reminders.createIndex('nextDue', 'nextDue', { unique: false })
      }
      if (!db.objectStoreNames.contains(STORES.history)) {
        const history = db.createObjectStore(STORES.history, { keyPath: 'id' })
        history.createIndex('plantId', 'plantId', { unique: false })
      }
      if (!db.objectStoreNames.contains(STORES.meta)) {
        db.createObjectStore(STORES.meta, { keyPath: 'key' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Не удалось открыть базу'))
  })
}

export async function withStore<T>(
  db: IDBDatabase,
  storeName: StoreName,
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => Promise<T> | T,
): Promise<T> {
  const tx = db.transaction(storeName, mode)
  const store = tx.objectStore(storeName)
  const result = await run(store)
  await transactionDone(tx)
  return result
}

export function transactionDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('Ошибка транзакции'))
    tx.onabort = () => reject(tx.error ?? new Error('Транзакция прервана'))
  })
}

export async function getAll<T>(store: IDBObjectStore): Promise<T[]> {
  return requestToPromise(store.getAll() as IDBRequest<T[]>)
}

export async function getByKey<T>(store: IDBObjectStore, key: IDBValidKey): Promise<T | undefined> {
  return requestToPromise(store.get(key) as IDBRequest<T | undefined>)
}

export async function putValue(store: IDBObjectStore, value: unknown): Promise<void> {
  await requestToPromise(store.put(value))
}

export async function deleteValue(store: IDBObjectStore, key: IDBValidKey): Promise<void> {
  await requestToPromise(store.delete(key))
}

export async function getAllByIndex<T>(
  store: IDBObjectStore,
  indexName: string,
  query: IDBValidKey,
): Promise<T[]> {
  return requestToPromise(store.index(indexName).getAll(query) as IDBRequest<T[]>)
}
