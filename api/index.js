import "dotenv/config";
import { config } from "./src/config/env.js";
import { app } from "./src/app.js";
import connectDB, { disconnectDB } from "./src/db/index.js";
import { seedIfEmpty } from "./src/seed/index.js";

await connectDB();

if (config.seedOnStart) {
  await seedIfEmpty();
}

const server = app.listen(config.port, () => {
  console.log(`Server is running at port: ${config.port}`);
});

const shutdown = () => {
  server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
