import { APP_NAME } from './app-info.js'
import { createServer } from './server.js'

// >1024 so the process can bind it as a non-root user.
const port = Number(process.env.PORT ?? 8080)
const host = process.env.HOST ?? '0.0.0.0'

createServer().listen(port, host, () => {
  console.log(`${APP_NAME} listening on http://${host}:${port}`)
})
