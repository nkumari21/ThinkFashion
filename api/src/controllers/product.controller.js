import mongoose from "mongoose";
import { Product } from "../models/product.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadImage } from "../utils/uploadImage.js";

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const exactMatch = (value) => ({ $regex: new RegExp(`^${escapeRegex(value)}$`, "i") });

const parseList = (value, field) => {
  if (value === undefined) return undefined;
  if (Array.isArray(value)) return value.map(String);
  if (typeof value !== "string") throw new ApiError(400, `Invalid ${field} format`);
  const trimmed = value.trim();
  if (trimmed.startsWith("[")) {
    try {
      return JSON.parse(trimmed).map(String);
    } catch {
      throw new ApiError(400, `Invalid ${field} format`);
    }
  }
  return trimmed.split(",").map((item) => item.trim()).filter(Boolean);
};

const parseCategory = (category) => {
  let parsed;
  try {
    parsed = typeof category === "string" ? JSON.parse(category) : category;
  } catch {
    throw new ApiError(400, "Invalid category format");
  }
  if (!parsed?.name || !parsed?.type) {
    throw new ApiError(400, "Category name and type are required");
  }
  return { name: parsed.name, type: parsed.type };
};

const parseNumber = (value, field) => {
  const number = Number(value);
  if (value === "" || value === null || !Number.isFinite(number) || number < 0) {
    throw new ApiError(400, `${field} must be a non-negative number`);
  }
  return number;
};

const assertValidId = (productId) => {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ApiError(400, "Invalid product ID");
  }
};

const addProduct = asyncHandler(async (req, res) => {
  const { description, name, price, stock, color, size, category } = req.body;

  if ([description, name].some((field) => typeof field !== "string" || field.trim() === "")) {
    throw new ApiError(400, "All fields are required");
  }

  if (!req.file) throw new ApiError(400, "Product image file is required");

  const product = await Product.create({
    name,
    description,
    productImage: await uploadImage(req.file),
    price: parseNumber(price, "price"),
    stock: parseNumber(stock, "stock"),
    category: parseCategory(category),
    owner: req.user._id,
    color: parseList(color, "color") || [],
    size: parseList(size, "size") || [],
  });

  res.status(201).json(new ApiResponse(201, product, "Product added successfully"));
});

const getProductsByCategoryType = asyncHandler(async (req, res) => {
  const { selectedCategory } = req.params;
  const match = exactMatch(selectedCategory);
  const products = await Product.find({ $or: [{ "category.type": match }, { "category.name": match }] });

  res.status(200).json(new ApiResponse(200, products, `Products of '${selectedCategory}' fetched`));
});

const getProductById = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  assertValidId(productId);

  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, "Product not found");

  res.status(200).json(new ApiResponse(200, product, `Product '${productId}' fetched`));
});

const getAllProducts = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const perPage = Math.min(Math.max(parseInt(req.query.perPage) || 12, 1), 100);
  const sortDirection = req.query.sort === "asc" ? 1 : -1;

  const query = {};

  if (req.query.categoryName) {
    query["category.name"] = exactMatch(req.query.categoryName);
  }

  if (req.query.categoryType) {
    query["category.type"] = exactMatch(req.query.categoryType);
  }

  const products = await Product.find(query)
    .sort({ createdAt: sortDirection })
    .skip((page - 1) * perPage)
    .limit(perPage);

  const totalProducts = await Product.countDocuments(query);

  res.status(200).json({
    success: true,
    products,
    totalProducts,
  });
});

const searchProducts = asyncHandler(async (req, res) => {
  const { searchTerm, sort, category } = req.query;
  const query = {};

  if (searchTerm) {
    const pattern = { $regex: escapeRegex(searchTerm), $options: "i" };
    query.$or = [
      { name: pattern },
      { "category.name": pattern },
      { "category.type": pattern },
    ];
  }
  if (category) {
    const match = exactMatch(category);
    const categoryFilter = { $or: [{ "category.name": match }, { "category.type": match }] };
    if (query.$or) {
      query.$and = [{ $or: query.$or }, categoryFilter];
      delete query.$or;
    } else {
      Object.assign(query, categoryFilter);
    }
  }

  let findQuery = Product.find(query);
  if (sort === "asc" || sort === "desc") {
    findQuery = findQuery.sort({ createdAt: sort === "asc" ? 1 : -1 });
  }

  const products = await findQuery.exec();
  res.status(200).json({ success: true, products, totalProducts: products.length });
});

const updateProduct = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  assertValidId(productId);

  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, "Product not found");

  const { description, name, price, stock, color, size, category } = req.body;
  const updateFields = {};

  if (description !== undefined) updateFields.description = description;
  if (name !== undefined) updateFields.name = name;
  if (price !== undefined) updateFields.price = parseNumber(price, "price");
  if (stock !== undefined) updateFields.stock = parseNumber(stock, "stock");
  if (color !== undefined) updateFields.color = parseList(color, "color");
  if (size !== undefined) updateFields.size = parseList(size, "size");
  if (category !== undefined) updateFields.category = parseCategory(category);
  if (req.file) {
    updateFields.productImage = await uploadImage(req.file);
  } else if (typeof req.body.productImage === "string" && /^https?:\/\//.test(req.body.productImage)) {
    updateFields.productImage = req.body.productImage.trim();
  }

  if (!Object.keys(updateFields).length) throw new ApiError(400, "No fields to update");

  const updatedProduct = await Product.findByIdAndUpdate(
    productId,
    { $set: updateFields },
    { new: true, runValidators: true }
  );
  res.status(200).json(new ApiResponse(200, updatedProduct, "Product updated successfully"));
});

const deleteProduct = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  assertValidId(productId);

  const deletedProduct = await Product.findByIdAndDelete(productId);
  if (!deletedProduct) throw new ApiError(404, "Product not found");

  res.status(200).json(new ApiResponse(200, {}, "Product deleted successfully"));
});

const countProducts = asyncHandler(async (req, res) => {
  const countByType = (group) => Product.countDocuments({ "category.name": exactMatch(group) });
  const [menCount, womenCount, kidsCount] = await Promise.all([
    countByType("Men"),
    countByType("Women"),
    countByType("Kids"),
  ]);

  const total = menCount + womenCount + kidsCount;
  const percent = (count) => total > 0 ? Math.round((count / total) * 100) : 0;

  res.status(200).json({
    success: true,
    counts: {
      men: percent(menCount),
      women: percent(womenCount),
      kids: percent(kidsCount),
    },
    totals: {
      men: menCount,
      women: womenCount,
      kids: kidsCount,
      all: await Product.estimatedDocumentCount(),
    },
  });
});

export {
  addProduct,
  getProductsByCategoryType,
  getAllProducts,
  searchProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  countProducts
};
