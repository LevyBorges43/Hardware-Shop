import { env } from "./env/index.ts";
import { app } from "./app.ts";
import { outboxRelay } from "../events/index.ts";
import { closeDatabase } from "../db/libs/prisma.ts";

app
  .listen({
    host: "::",
    port: env.PORT,
  })
  .then(() => {
    outboxRelay.start({
      mode: env.OUTBOX_MODE,
      pollIntervalMs: env.OUTBOX_POLL_INTERVAL_MS,
    });
    console.log(
      ` 🚀Server is running on port ${env.PORT} (outbox: ${env.OUTBOX_MODE})!`
    );
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });

let isShuttingDown = false;

const shutdown = async () => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  outboxRelay.stop();
  await app.close();
  await outboxRelay.waitForIdle();
  await closeDatabase();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
