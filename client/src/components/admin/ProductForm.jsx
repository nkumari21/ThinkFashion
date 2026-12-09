import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Panel, buttonClass, inputClass } from "./AdminUI";
import { assetUrl } from "../../utils/api";

const DEPARTMENTS = ["Men", "Women", "Kids"];
const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL"];
const CATEGORY_SUGGESTIONS = [
  "Hoodie",
  "Jacket",
  "Panjabi",
  "Polo T-shirt",
  "Half Sleeve T-shirt",
  "Shirt",
  "Trouser",
  "Gown",
  "Skirts",
  "T-Shirt",
];

export const emptyProduct = {
  name: "",
  description: "",
  price: "",
  stock: "",
  categoryType: "Men",
  categoryName: "",
  sizes: [],
  colors: [],
  image: null,
  imageUrl: "",
};

export const productToForm = (product) => ({
  ...emptyProduct,
  name: product.name || "",
  description: product.description || "",
  price: product.price ?? "",
  stock: product.stock ?? "",
  categoryType: product.category?.type || "Men",
  categoryName: product.category?.name || "",
  sizes: Array.isArray(product.size) ? product.size : [],
  colors: Array.isArray(product.color) ? product.color : [],
  imageUrl: product.productImage || "",
});

export const buildProductFormData = (values) => {
  const data = new FormData();
  data.append("name", values.name.trim());
  data.append("description", values.description.trim());
  data.append("price", String(values.price));
  data.append("stock", String(values.stock));
  data.append("category", JSON.stringify({ name: values.categoryName.trim(), type: values.categoryType }));
  data.append("size", JSON.stringify(values.sizes));
  data.append("color", JSON.stringify(values.colors));
  if (values.image) data.append("productImage", values.image);
  return data;
};

const Field = ({ label, children, hint }) => (
  <label className="block">
    <span className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">{label}</span>
    {children}
    {hint && <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">{hint}</span>}
  </label>
);

const ProductForm = ({ initialValues = emptyProduct, submitLabel, submitting, error, requireImage, onSubmit }) => {
  const [form, setForm] = useState(initialValues);
  const [colorInput, setColorInput] = useState("");
  const [preview, setPreview] = useState(initialValues.imageUrl);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    setForm(initialValues);
    setPreview(initialValues.imageUrl);
  }, [initialValues]);

  useEffect(() => {
    if (!form.image) return undefined;
    const url = URL.createObjectURL(form.image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [form.image]);

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const toggleSize = (size) =>
    update("sizes", form.sizes.includes(size) ? form.sizes.filter((s) => s !== size) : [...form.sizes, size]);

  const addColors = () => {
    const next = colorInput
      .split(",")
      .map((c) => c.trim())
      .filter((c) => c && !form.colors.some((existing) => existing.toLowerCase() === c.toLowerCase()));
    if (next.length) update("colors", [...form.colors, ...next]);
    setColorInput("");
  };

  const handleColorKey = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addColors();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError("");
    const pendingColors = colorInput
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
    const values = { ...form, colors: [...new Set([...form.colors, ...pendingColors])] };
    if (requireImage && !values.image) return setLocalError("Please choose a product image.");
    if (!values.sizes.length) return setLocalError("Select at least one size.");
    if (!values.colors.length) return setLocalError("Add at least one color.");
    if (Number(values.price) <= 0) return setLocalError("Price must be greater than zero.");
    if (Number(values.stock) < 0) return setLocalError("Stock cannot be negative.");
    setColorInput("");
    onSubmit(values);
  };

  const message = localError || error;

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Panel className="space-y-5 p-5 lg:col-span-2">
        <Field label="Name">
          <input className={inputClass} value={form.name} onChange={(e) => update("name", e.target.value)} required />
        </Field>
        <Field label="Description">
          <textarea
            rows={5}
            className={inputClass}
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            required
          />
        </Field>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Price">
            <input
              type="number"
              min="0"
              step="0.01"
              className={inputClass}
              value={form.price}
              onChange={(e) => update("price", e.target.value)}
              required
            />
          </Field>
          <Field label="Stock">
            <input
              type="number"
              min="0"
              step="1"
              className={inputClass}
              value={form.stock}
              onChange={(e) => update("stock", e.target.value)}
              required
            />
          </Field>
          <Field label="Department">
            <select
              className={inputClass}
              value={form.categoryType}
              onChange={(e) => update("categoryType", e.target.value)}
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Category">
            <input
              list="admin-category-suggestions"
              className={inputClass}
              value={form.categoryName}
              onChange={(e) => update("categoryName", e.target.value)}
              placeholder="e.g. Hoodie"
              required
            />
            <datalist id="admin-category-suggestions">
              {CATEGORY_SUGGESTIONS.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>
        </div>

        <div>
          <span className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">Sizes</span>
          <div className="flex flex-wrap gap-2">
            {[...new Set([...SIZE_OPTIONS, ...form.sizes])].map((size) => {
              const active = form.sizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleSize(size)}
                  className={`min-w-[3rem] rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "border-ink bg-ink text-white ring-2 ring-accent/30 dark:border-white dark:bg-white dark:text-ink"
                      : "border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">Colors</span>
          <div className="flex gap-2">
            <input
              className={inputClass}
              value={colorInput}
              onChange={(e) => setColorInput(e.target.value)}
              onKeyDown={handleColorKey}
              placeholder="Type a color and press Enter"
            />
            <button type="button" className={buttonClass("secondary")} onClick={addColors}>
              Add
            </button>
          </div>
          {form.colors.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {form.colors.map((color) => (
                <span
                  key={color}
                  className="inline-flex items-center gap-1 rounded-full bg-cream px-3 py-1 text-xs font-medium text-ink dark:bg-gray-800 dark:text-gray-200"
                >
                  {color}
                  <button
                    type="button"
                    aria-label={`Remove ${color}`}
                    className="ml-1 text-gray-400 hover:text-red-500"
                    onClick={() => update("colors", form.colors.filter((c) => c !== color))}
                  >
                    x
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </Panel>

      <div className="space-y-6">
        <Panel className="p-5">
          <span className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">Image</span>
          <div className="mb-3 flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-dashed border-gray-300 bg-cream/60 dark:border-gray-700 dark:bg-gray-800">
            {preview ? (
              <img src={assetUrl(preview)} alt="Product preview" className="h-full w-full object-cover" />
            ) : (
              <span className="text-sm text-gray-400">No image selected</span>
            )}
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => e.target.files[0] && update("image", e.target.files[0])}
            className="block w-full text-sm text-gray-600 file:mr-3 file:rounded-full file:border-0 file:bg-ink file:px-4 file:py-2 file:text-xs file:font-semibold file:uppercase file:tracking-[0.12em] file:text-white hover:file:bg-black/80 dark:text-gray-300 dark:file:bg-white dark:file:text-ink"
          />
        </Panel>

        {message && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
            {message}
          </p>
        )}

        <div className="flex gap-3">
          <Link to="/admin/products" className={`${buttonClass("secondary")} flex-1`}>
            Cancel
          </Link>
          <button type="submit" disabled={submitting} className={`${buttonClass("primary")} flex-1`}>
            {submitting ? "Saving..." : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
};

export default ProductForm;
