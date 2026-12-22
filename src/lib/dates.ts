const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export function todayIso(now = new Date()): string {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseIsoDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, (month ?? 1) - 1, day ?? 1)
}

export function addDays(isoDate: string, days: number): string {
  const date = parseIsoDate(isoDate)
  date.setDate(date.getDate() + days)
  return todayIso(date)
}

export function diffDays(fromIso: string, toIso: string): number {
  const from = parseIsoDate(fromIso).getTime()
  const to = parseIsoDate(toIso).getTime()
  return Math.round((to - from) / 86_400_000)
}

export function isIsoDate(value: string): boolean {
  return ISO_DATE.test(value)
}

export function formatRuDate(isoDate: string): string {
  if (!isoDate) return ''
  return parseIsoDate(isoDate).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
  })
}

export function formatRuDateTime(iso: string): string {
  const date = new Date(iso)
  return date.toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function weekdayShort(isoDate: string): string {
  return parseIsoDate(isoDate).toLocaleDateString('ru-RU', { weekday: 'short' })
}

export function dayNumber(isoDate: string): string {
  return String(parseIsoDate(isoDate).getDate())
}

export function relativeDueLabel(nextDue: string, today = todayIso()): string {
  const delta = diffDays(today, nextDue)
  if (delta < 0) {
    const days = Math.abs(delta)
    return days === 1 ? 'Вчера' : `Просрочено на ${days} дн.`
  }
  if (delta === 0) return 'Сегодня'
  if (delta === 1) return 'Завтра'
  return formatRuDate(nextDue)
}
