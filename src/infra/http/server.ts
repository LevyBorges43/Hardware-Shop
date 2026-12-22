import { env } from "./env/index.ts"
import { app } from "./app.ts"
import { outboxRelay } from "../events/index.ts"

app.listen({
    host: '::',
    port: env.PORT
}).then(() => {
    outboxRelay.start()
    console.log(` 🚀Server is running on port ${env.PORT}!`)
}).catch(err => {
    console.error(err)
    process.exit(1)
})

const shutdown = async () => {
    outboxRelay.stop()
    await app.close()
    process.exit(0)
}

process.on("SIGINT", shutdown)
process.on("SIGTERM", shutdown)