import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react()],
    define: {
      // Адрес WebSocket-сервера синхронизации (необязательно).
      // Если не задан, приложение вычислит его из адреса страницы.
      __REALTIME_URL__: JSON.stringify(env.VITE_REALTIME_URL ?? '')
    },
    server: {
      // host: true — приложение доступно другим компьютерам в локальной сети.
      host: true,
      port: 5173,
      open: false
    },
    preview: {
      host: true,
      port: 4173
    }
  }
})
