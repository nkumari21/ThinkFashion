import { User } from "../models/user.model.js";
import { Product } from "../models/product.model.js";
import { products } from "./products.js";

const ADMIN_USER = {
  username: "admin",
  fullName: "Admin ThinkFashion",
  email: "thinkfashion@gmail.com",
  password: "abc123",
  isAdmin: true,
};

const ensureAdmin = async () => {
  const existingAdmin = await User.findOne({ email: ADMIN_USER.email });
  if (existingAdmin) return { admin: existingAdmin, created: false };

  const admin = await User.create(ADMIN_USER);
  return { admin, created: true };
};

const insertProducts = async (items, owner) => {
  return Product.insertMany(items.map((item) => ({ ...item, owner: owner?._id })));
};

const seedIfEmpty = async () => {
  if ((await User.estimatedDocumentCount()) === 0) {
    await ensureAdmin();
    console.log(`Seeded admin user ${ADMIN_USER.email}`);
  }

  if ((await Product.estimatedDocumentCount()) === 0) {
    const owner = await User.findOne({ isAdmin: true });
    const inserted = await insertProducts(products, owner);
    console.log(`Seeded ${inserted.length} products`);
  }
};

export { ADMIN_USER, ensureAdmin, insertProducts, seedIfEmpty };
