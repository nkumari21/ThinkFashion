import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import ProductForm, { buildProductFormData, productToForm } from "../../components/admin/ProductForm";
import useAdminFetch from "../../components/admin/useAdminFetch";
import { AsyncContent, PageHeader, Panel } from "../../components/admin/AdminUI";
import { apiJson } from "../../utils/api";

const EditPage = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useAdminFetch(`/api/product/${productId}`);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const initialValues = useMemo(() => (data?.data ? productToForm(data.data) : null), [data]);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    setSubmitError("");
    try {
      await apiJson(`/api/product/update/${productId}`, {
        method: "PATCH",
        body: buildProductFormData(values),
      });
      navigate("/admin/products");
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout>
      <PageHeader eyebrow="Catalog" title="Edit product" subtitle={initialValues?.name} />
      {loading || error ? (
        <Panel>
          <AsyncContent loading={loading} error={error} onRetry={reload} />
        </Panel>
      ) : (
        initialValues && (
          <ProductForm
            initialValues={initialValues}
            submitLabel="Save changes"
            submitting={submitting}
            error={submitError}
            onSubmit={handleSubmit}
          />
        )
      )}
    </AdminLayout>
  );
};

export default EditPage;
