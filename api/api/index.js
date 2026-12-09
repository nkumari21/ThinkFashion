import { app } from "../src/app.js";
import connectDB from "../src/db/index.js";
import { seedIfEmpty } from "../src/seed/index.js";
import { config } from "../src/config/env.js";

let ready;

const init = async () => {
  await connectDB();
  if (config.seedOnStart) await seedIfEmpty();
};

export default async function handler(req, res) {
  if (!ready) ready = init().catch((error) => {
    ready = undefined;
    throw error;
  });
  await ready;
  return app(req, res);
}
