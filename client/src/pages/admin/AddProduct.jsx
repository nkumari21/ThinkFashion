import React, { useState } from "react";
import { Link } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import ProductForm, { buildProductFormData, emptyProduct } from "../../components/admin/ProductForm";
import { PageHeader } from "../../components/admin/AdminUI";
import { apiJson } from "../../utils/api";

const AddProduct = () => {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState(null);
  const [formKey, setFormKey] = useState(0);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    setError("");
    setCreated(null);
    try {
      const data = await apiJson("/api/product/addProduct", {
        method: "POST",
        body: buildProductFormData(values),
      });
      setCreated(data.data);
      setFormKey((k) => k + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout>
      <PageHeader eyebrow="Catalog" title="Add product" subtitle="Create a new product in the catalog" />
      {created && (
        <p className="mb-6 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800 dark:bg-green-900/30 dark:text-green-300">
          &ldquo;{created.name}&rdquo; was added.{" "}
          <Link to={`/product/edit/${created._id}`} className="font-medium underline">
            Edit it
          </Link>{" "}
          or{" "}
          <Link to="/admin/products" className="font-medium underline">
            view all products
          </Link>
          .
        </p>
      )}
      <ProductForm
        key={formKey}
        initialValues={emptyProduct}
        submitLabel="Add product"
        submitting={submitting}
        error={error}
        requireImage
        onSubmit={handleSubmit}
      />
    </AdminLayout>
  );
};

export default AddProduct;
