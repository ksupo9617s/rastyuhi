import { LayoutGrid, List, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PlantCard } from '../components/PlantCard'
import { EmptyShelfArt } from '../components/illustrations'
import { Chip, GhostButton, PrimaryButton, Screen } from '../components/ui'
import { useAppState } from '../context/AppState'
import { filterPlants, nearestReminder, type ShelfFilter } from '../lib/plantQueries'

const FILTERS: { id: ShelfFilter; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'care', label: 'Нужен уход' },
  { id: 'shade', label: 'Теневыносливые' },
  { id: 'variegated', label: 'Вариегатные' },
]

export function ShelfScreen() {
  const navigate = useNavigate()
  const { plants, reminders, prefs, setShelfView, hasDemo, repo, refresh } = useAppState()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<ShelfFilter>('all')

  const visible = useMemo(
    () => filterPlants(plants, reminders, query, filter),
    [plants, reminders, query, filter],
  )

  return (
    <Screen>
      <div className="mb-4 flex items-center gap-2">
        <label className="flex flex-1 items-center gap-2 rounded-2xl bg-card px-3 py-3 shadow-[var(--shadow-card)]">
          <Search size={18} className="text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Найти растение"
            className="w-full bg-transparent text-[15px] outline-none placeholder:text-muted"
          />
        </label>
        <button
          type="button"
          onClick={() => void setShelfView(prefs.shelfView === 'grid' ? 'list' : 'grid')}
          className="pressable rounded-2xl bg-card p-3 text-primary shadow-[var(--shadow-card)]"
          aria-label={prefs.shelfView === 'grid' ? 'Показать списком' : 'Показать сеткой'}
        >
          {prefs.shelfView === 'grid' ? <List size={18} /> : <LayoutGrid size={18} />}
        </button>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <Chip key={item.id} active={filter === item.id} onClick={() => setFilter(item.id)}>
            {item.label}
          </Chip>
        ))}
      </div>

      {plants.length === 0 ? (
        <div className="rounded-3xl bg-card px-5 py-8 text-center shadow-[var(--shadow-card)]">
          <EmptyShelfArt className="mx-auto h-40 w-52" />
          <h2 className="mt-2 text-lg font-semibold">Полка пока пустая</h2>
          <p className="mt-2 text-sm leading-6 text-muted">
            Добавьте первое растение — с фото, системой посадки и напоминаниями.
          </p>
        </div>
      ) : visible.length === 0 ? (
        <p className="px-1 py-8 text-center text-sm text-muted">Ничего не нашлось по этому запросу.</p>
      ) : (
        <div className={prefs.shelfView === 'grid' ? 'grid grid-cols-2 gap-3' : 'space-y-3'}>
          {visible.map((plant) => (
            <PlantCard
              key={plant.id}
              plant={plant}
              reminder={nearestReminder(plant.id, reminders)}
              view={prefs.shelfView}
            />
          ))}
        </div>
      )}

      <div className="mt-5 space-y-3">
        <PrimaryButton className="w-full" onClick={() => navigate('/plants/new')}>
          <Plus size={18} />
          Добавить растение
        </PrimaryButton>
        {hasDemo && (
          <GhostButton
            className="w-full"
            onClick={() => {
              void repo.clearDemo().then(() => refresh())
            }}
          >
            Убрать демо-растения
          </GhostButton>
        )}
      </div>
    </Screen>
  )
}
