import { createRealtimeServer } from './server.js'

const port = Number(process.env.PORT ?? 4000)
const server = createRealtimeServer()

const bootstrap = async (): Promise<void> => {
  const actualPort = await server.listen(port)

  console.log(`Realtime-сервер списка покупок запущен: http://localhost:${actualPort} (ws://localhost:${actualPort})`)
}

void bootstrap()
