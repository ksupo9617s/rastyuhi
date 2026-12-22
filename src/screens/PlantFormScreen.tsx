import { ArrowLeft, Camera, ImagePlus } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { PlantPlaceholderArt } from '../components/illustrations'
import {
  Field,
  GhostButton,
  PrimaryButton,
  Screen,
  TextArea,
  TextInput,
  Toggle,
} from '../components/ui'
import { useAppState } from '../context/AppState'
import { usePhotoUrl } from '../hooks/usePhotoUrl'
import { addDays, todayIso } from '../lib/dates'
import { createId } from '../lib/ids'
import { compressImage } from '../lib/photos'
import {
  DEFAULT_REMINDER_DAYS,
  PLANTING_SYSTEMS,
  REMINDER_KINDS,
  type Plant,
  type PlantDraft,
  type Reminder,
  type ReminderDraft,
} from '../types'

function emptyDraft(): PlantDraft {
  return {
    name: '',
    cultivar: '',
    purchaseDate: '',
    potVolumeLiters: '',
    soil: '',
    plantingSystem: 'pot',
    shadeTolerant: false,
    variegated: false,
    notes: '',
    photoFile: null,
    photoPreview: null,
    removePhoto: false,
    reminders: REMINDER_KINDS.map((kind) => ({
      kind: kind.id,
      enabled: kind.id === 'water_check',
      mode: 'interval',
      days: DEFAULT_REMINDER_DAYS[kind.id],
      date: todayIso(),
    })),
  }
}

export function PlantFormScreen() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { repo, refresh } = useAppState()
  const [draft, setDraft] = useState<PlantDraft>(emptyDraft)
  const [existing, setExisting] = useState<Plant | null>(null)
  const [existingReminders, setExistingReminders] = useState<Reminder[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const galleryRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const existingPhoto = usePhotoUrl(existing?.photoId && !draft.removePhoto ? existing.photoId : null)

  useEffect(() => {
    if (!id) return
    void Promise.all([repo.getPlant(id), repo.listReminders(id)]).then(([plant, reminders]) => {
      if (!plant) return
      setExisting(plant)
      setExistingReminders(reminders)
      setDraft({
        name: plant.name,
        cultivar: plant.cultivar,
        purchaseDate: plant.purchaseDate,
        potVolumeLiters: plant.potVolumeLiters != null ? String(plant.potVolumeLiters) : '',
        soil: plant.soil,
        plantingSystem: plant.plantingSystem,
        shadeTolerant: plant.shadeTolerant,
        variegated: plant.variegated,
        notes: plant.notes,
        photoFile: null,
        photoPreview: null,
        removePhoto: false,
        reminders: REMINDER_KINDS.map((kind) => {
          const current = reminders.find((item) => item.kind === kind.id)
          return {
            kind: kind.id,
            enabled: Boolean(current),
            mode: current?.periodicity.type === 'date' ? 'date' : 'interval',
            days:
              current?.periodicity.type === 'interval'
                ? current.periodicity.days
                : DEFAULT_REMINDER_DAYS[kind.id],
            date: current?.periodicity.type === 'date' ? current.periodicity.date : current?.nextDue ?? todayIso(),
          } satisfies ReminderDraft
        }),
      })
    })
  }, [id, repo])

  const preview = draft.photoPreview ?? existingPhoto
  const canSave = draft.name.trim().length > 0 && !saving

  const title = useMemo(() => (isEdit ? 'Изменить растение' : 'Новое растение'), [isEdit])

  async function onPick(file: File | undefined) {
    if (!file) return
    const previewUrl = URL.createObjectURL(file)
    setDraft((current) => ({
      ...current,
      photoFile: file,
      photoPreview: previewUrl,
      removePhoto: false,
    }))
  }

  async function save() {
    if (!canSave) return
    setSaving(true)
    setError(null)
    try {
      const now = new Date()
      const plantId = existing?.id ?? createId()
      let photoId = existing?.photoId ?? null

      if (draft.removePhoto && photoId) {
        await repo.deletePhoto(photoId)
        photoId = null
      }

      if (draft.photoFile) {
        const blob = await compressImage(draft.photoFile)
        if (photoId) await repo.deletePhoto(photoId)
        photoId = createId()
        await repo.savePhoto({
          id: photoId,
          blob,
          mimeType: blob.type || 'image/jpeg',
          createdAt: now.toISOString(),
        })
      }

      const volume = draft.potVolumeLiters.trim()
      const plant: Plant = {
        id: plantId,
        name: draft.name.trim(),
        cultivar: draft.cultivar.trim(),
        purchaseDate: draft.purchaseDate,
        potVolumeLiters: volume ? Number(volume.replace(',', '.')) : null,
        soil: draft.soil.trim(),
        plantingSystem: draft.plantingSystem,
        shadeTolerant: draft.shadeTolerant,
        variegated: draft.variegated,
        notes: draft.notes.trim(),
        photoId,
        isDemo: false,
        createdAt: existing?.createdAt ?? now.toISOString(),
        updatedAt: now.toISOString(),
      }

      const reminders: Reminder[] = draft.reminders
        .filter((item) => item.enabled)
        .map((item) => {
          const previous = existingReminders.find((entry) => entry.kind === item.kind)
          const days = Math.max(1, Number(item.days) || 1)
          const periodicity =
            item.mode === 'interval'
              ? { type: 'interval' as const, days }
              : { type: 'date' as const, date: item.date }
          const samePeriod =
            previous &&
            previous.periodicity.type === periodicity.type &&
            (periodicity.type === 'interval'
              ? previous.periodicity.type === 'interval' && previous.periodicity.days === periodicity.days
              : previous.periodicity.type === 'date' && previous.periodicity.date === periodicity.date)
          return {
            id: previous?.id ?? createId(),
            plantId,
            kind: item.kind,
            periodicity,
            nextDue: samePeriod
              ? previous.nextDue
              : item.mode === 'interval'
                ? addDays(todayIso(now), days)
                : item.date,
            createdAt: previous?.createdAt ?? now.toISOString(),
          }
        })

      await repo.savePlant(plant)
      await repo.replacePlantReminders(plantId, reminders)
      if (!existing) {
        await repo.addHistory({
          id: createId(),
          plantId,
          kind: 'created',
          completedAt: now.toISOString(),
          note: 'Растение добавлено на полку',
          reminderId: null,
        })
      }
      await refresh()
      navigate(`/plants/${plantId}`, { replace: true })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не удалось сохранить')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto min-h-dvh w-full max-w-lg bg-bg">
      <header className="safe-top sticky top-0 z-20 bg-bg/90 px-4 pb-3 backdrop-blur-md">
        <button
          type="button"
          onClick={() => navigate(existing ? `/plants/${existing.id}` : '/')}
          className="pressable mb-3 inline-flex items-center gap-2 text-sm text-primary"
        >
          <ArrowLeft size={16} />
          Назад
        </button>
        <h1 className="text-[28px] font-semibold">{title}</h1>
      </header>

      <Screen>
        <div className="overflow-hidden rounded-3xl bg-card shadow-[var(--shadow-card)]">
          <div className="aspect-[4/3] bg-chip">
            {preview ? (
              <img src={preview} alt="Фото растения" className="h-full w-full object-cover" />
            ) : (
              <PlantPlaceholderArt className="h-full w-full" />
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 p-3">
            <GhostButton onClick={() => galleryRef.current?.click()}>
              <ImagePlus size={16} />
              Галерея
            </GhostButton>
            <GhostButton onClick={() => cameraRef.current?.click()}>
              <Camera size={16} />
              Камера
            </GhostButton>
          </div>
          {(preview || existing?.photoId) && (
            <button
              type="button"
              className="w-full pb-3 text-sm text-warm"
              onClick={() =>
                setDraft((current) => ({
                  ...current,
                  photoFile: null,
                  photoPreview: null,
                  removePhoto: true,
                }))
              }
            >
              Убрать фото
            </button>
          )}
          <input
            ref={galleryRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => void onPick(event.target.files?.[0])}
          />
          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(event) => void onPick(event.target.files?.[0])}
          />
        </div>

        <div className="mt-4 space-y-3">
          <Field label="Название">
            <TextInput
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              placeholder="Например, Монстера"
            />
          </Field>
          <Field label="Сорт">
            <TextInput
              value={draft.cultivar}
              onChange={(event) => setDraft({ ...draft, cultivar: event.target.value })}
              placeholder="Необязательно"
            />
          </Field>
          <Field label="Дата покупки">
            <TextInput
              type="date"
              value={draft.purchaseDate}
              onChange={(event) => setDraft({ ...draft, purchaseDate: event.target.value })}
            />
          </Field>
          <Field label="Объём горшка, л">
            <TextInput
              inputMode="decimal"
              value={draft.potVolumeLiters}
              onChange={(event) => setDraft({ ...draft, potVolumeLiters: event.target.value })}
              placeholder="Например, 2.5"
            />
          </Field>
          <Field label="Грунт">
            <TextInput
              value={draft.soil}
              onChange={(event) => setDraft({ ...draft, soil: event.target.value })}
              placeholder="Состав или название смеси"
            />
          </Field>
        </div>

        <div className="mt-4">
          <p className="mb-2 text-sm text-muted">Система посадки</p>
          <div className="grid grid-cols-2 gap-2">
            {PLANTING_SYSTEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setDraft({ ...draft, plantingSystem: item.id })}
                className={`pressable rounded-2xl px-3 py-3 text-sm ${
                  draft.plantingSystem === item.id ? 'bg-primary text-card' : 'bg-card text-ink shadow-[var(--shadow-card)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <Toggle
            label="Теневыносливое"
            checked={draft.shadeTolerant}
            onChange={(shadeTolerant) => setDraft({ ...draft, shadeTolerant })}
          />
          <Toggle
            label="Вариегатное"
            checked={draft.variegated}
            onChange={(variegated) => setDraft({ ...draft, variegated })}
          />
        </div>

        <div className="mt-4">
          <Field label="Личные заметки">
            <TextArea
              value={draft.notes}
              onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
              placeholder="Что важно помнить именно про это растение"
            />
          </Field>
        </div>

        <section className="mt-6">
          <h2 className="mb-3 text-lg font-semibold">Напоминания</h2>
          <div className="space-y-3">
            {draft.reminders.map((reminder, index) => (
              <div key={reminder.kind} className="rounded-3xl bg-card p-4 shadow-[var(--shadow-card)]">
                <Toggle
                  label={REMINDER_KINDS.find((item) => item.id === reminder.kind)?.label ?? reminder.kind}
                  checked={reminder.enabled}
                  onChange={(enabled) => updateReminder(index, { enabled })}
                />
                {reminder.enabled && (
                  <div className="mt-3 space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => updateReminder(index, { mode: 'interval' })}
                        className={`pressable rounded-2xl px-3 py-2 text-sm ${
                          reminder.mode === 'interval' ? 'bg-primary text-card' : 'bg-bg'
                        }`}
                      >
                        Каждые N дней
                      </button>
                      <button
                        type="button"
                        onClick={() => updateReminder(index, { mode: 'date' })}
                        className={`pressable rounded-2xl px-3 py-2 text-sm ${
                          reminder.mode === 'date' ? 'bg-primary text-card' : 'bg-bg'
                        }`}
                      >
                        Конкретная дата
                      </button>
                    </div>
                    {reminder.mode === 'interval' ? (
                      <TextInput
                        type="number"
                        min={1}
                        value={reminder.days}
                        onChange={(event) => updateReminder(index, { days: Number(event.target.value) })}
                      />
                    ) : (
                      <TextInput
                        type="date"
                        value={reminder.date}
                        onChange={(event) => updateReminder(index, { date: event.target.value })}
                      />
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {error && <p className="mt-4 text-sm text-warm">{error}</p>}

        <PrimaryButton className="mt-6 mb-8 w-full" disabled={!canSave} onClick={() => void save()}>
          {saving ? 'Сохраняю…' : 'Сохранить'}
        </PrimaryButton>
      </Screen>
    </div>
  )

  function updateReminder(index: number, patch: Partial<ReminderDraft>) {
    setDraft((current) => ({
      ...current,
      reminders: current.reminders.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    }))
  }
}
