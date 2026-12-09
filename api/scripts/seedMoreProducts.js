import "../src/config/env.js";
import connectDB, { disconnectDB } from "../src/db/index.js";
import { ensureAdmin, insertProducts } from "../src/seed/index.js";
import { moreProducts } from "../src/seed/products.js";

await connectDB();
const { admin } = await ensureAdmin();
const inserted = await insertProducts(moreProducts, admin);
console.log(`${inserted.length} products inserted`);
await disconnectDB();
