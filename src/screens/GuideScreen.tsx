import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { IdentifyArt } from '../components/illustrations'
import { Card, Screen } from '../components/ui'
import { REFERENCE_PLANTS } from '../data/reference'

export function GuideScreen() {
  const navigate = useNavigate()
  const [identifyNote, setIdentifyNote] = useState(false)

  return (
    <Screen>
      <button
        type="button"
        onClick={() => setIdentifyNote(true)}
        className="pressable mb-4 flex w-full items-center gap-3 rounded-3xl bg-card p-4 text-left shadow-[var(--shadow-card)]"
      >
        <IdentifyArt className="h-12 w-12" />
        <div>
          <p className="font-medium">Определить по фото</p>
          <p className="text-sm text-muted">
            {identifyNote ? 'Распознавание появится позже, пока можно выбрать растение из списка.' : 'Скоро подключим распознавание'}
          </p>
        </div>
      </button>

      <div className="space-y-3">
        {REFERENCE_PLANTS.map((plant) => (
          <Card key={plant.id} className="p-4" onClick={() => navigate(`/guide/${plant.id}`)}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[17px] font-semibold">{plant.name}</h2>
                <p className="text-sm text-muted">{plant.latin}</p>
              </div>
              {plant.shadeTolerant && (
                <span className="rounded-full bg-chip px-2 py-1 text-[11px] text-primary">Тень</span>
              )}
            </div>
            <p className="mt-2 text-sm leading-6 text-muted">{plant.blurb}</p>
          </Card>
        ))}
      </div>
    </Screen>
  )
}
