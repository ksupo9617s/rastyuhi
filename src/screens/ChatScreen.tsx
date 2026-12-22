import { ChatArt } from '../components/illustrations'
import { Screen } from '../components/ui'

export function ChatScreen() {
  return (
    <Screen>
      <div className="rounded-3xl bg-card px-5 py-10 text-center shadow-[var(--shadow-card)]">
        <ChatArt className="mx-auto h-40 w-56" />
        <h2 className="mt-3 text-xl font-semibold">Общий чат цветоводов</h2>
        <p className="mx-auto mt-3 max-w-xs text-sm leading-6 text-muted">
          Здесь появится спокойное место, чтобы делиться фото, спрашивать про полив и смотреть, как
          растут чужие полки. Пока это заготовка третьего этапа.
        </p>
      </div>
    </Screen>
  )
}
