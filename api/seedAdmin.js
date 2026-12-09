import "./src/config/env.js";
import connectDB, { disconnectDB } from "./src/db/index.js";
import { ensureAdmin } from "./src/seed/index.js";

await connectDB();
const { admin, created } = await ensureAdmin();
console.log(created ? `Admin user ${admin.email} created` : `Admin user ${admin.email} already exists`);
await disconnectDB();
