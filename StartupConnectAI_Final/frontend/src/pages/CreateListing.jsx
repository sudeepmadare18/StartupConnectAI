
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Package,
  BriefcaseBusiness,
  IndianRupee,
  Image as ImageIcon,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import api from "../services/api";

const INITIAL_FORM = {
  name: "",
  listing_type: "product",
  category: "",
  description: "",
  price: "",
  currency: "INR",
  image_url: "",
};

function getErrorMessage(error) {
  const detail = error.response?.data?.detail;

  if (typeof detail === "string") return detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg || "Invalid input").join(", ");
  }

  return "Unable to publish your listing. Please try again.";
}

export default function CreateListing() {
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (error) setError("");
  };

  const validateForm = () => {
    const name = form.name.trim();
    const category = form.category.trim();
    const description = form.description.trim();
    const priceText = form.price.trim();
    const imageUrl = form.image_url.trim();

    if (name.length < 2 || name.length > 200) {
      return "Listing name must contain between 2 and 200 characters.";
    }

    if (!["product", "service"].includes(form.listing_type)) {
      return "Select a valid listing type.";
    }

    if (category.length < 2 || category.length > 150) {
      return "Category must contain between 2 and 150 characters.";
    }

    if (description.length < 20 || description.length > 5000) {
      return "Description must contain between 20 and 5000 characters.";
    }

    if (
      priceText !== "" &&
      (!Number.isFinite(Number(priceText)) || Number(priceText) < 0)
    ) {
      return "Enter a valid price greater than or equal to zero.";
    }

    if (!["INR", "USD", "EUR"].includes(form.currency)) {
      return "Select a valid currency.";
    }

    if (imageUrl) {
      try {
        const parsed = new URL(imageUrl);

        if (!["http:", "https:"].includes(parsed.protocol)) {
          return "Image URL must begin with http:// or https://.";
        }
      } catch {
        return "Enter a valid image URL.";
      }
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading) return;

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      name: form.name.trim(),
      listing_type: form.listing_type,
      category: form.category.trim(),
      description: form.description.trim(),
      price: form.price.trim() === "" ? null : Number(form.price),
      currency: form.currency,
      image_url: form.image_url.trim() || null,
    };

    try {
      setLoading(true);
      setError("");

      await api.post("/marketplace/listings", payload);

      navigate("/market-connect/my-listings", {
        state: {
          success: "Your listing was published successfully.",
        },
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <Link
            to="/market-connect"
            className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600"
          >
            <ArrowLeft size={18} />
            Back to Marketplace
          </Link>

          <span className="text-sm font-bold text-blue-700">
            Market Connect
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-10">
        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-wider text-blue-600">
            Marketplace Management
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Publish a Listing
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            Provide accurate information about the products or services your
            organization offers.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-9"
        >
          <h2 className="text-lg font-bold text-slate-900">
            Listing Information
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Fields marked with * are required.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <div className="mt-7 grid gap-6 md:grid-cols-2">
            <div className="md:col-span-2">
              <label
                htmlFor="listing-name"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Listing name *
              </label>

              <input
                id="listing-name"
                required
                name="name"
                value={form.name}
                onChange={handleChange}
                minLength={2}
                maxLength={200}
                placeholder="Example: AI Business Automation Platform"
                disabled={loading}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {form.name.length}/200 characters
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Listing type *
              </label>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={loading}
                  aria-pressed={form.listing_type === "product"}
                  onClick={() =>
                    setForm((previous) => ({
                      ...previous,
                      listing_type: "product",
                    }))
                  }
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold disabled:opacity-60 ${
                    form.listing_type === "product"
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Package size={18} />
                  Product
                </button>

                <button
                  type="button"
                  disabled={loading}
                  aria-pressed={form.listing_type === "service"}
                  onClick={() =>
                    setForm((previous) => ({
                      ...previous,
                      listing_type: "service",
                    }))
                  }
                  className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold disabled:opacity-60 ${
                    form.listing_type === "service"
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <BriefcaseBusiness size={18} />
                  Service
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="listing-category"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Category *
              </label>

              <input
                id="listing-category"
                required
                name="category"
                value={form.category}
                onChange={handleChange}
                minLength={2}
                maxLength={150}
                placeholder="Artificial Intelligence"
                disabled={loading}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="listing-description"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Description *
              </label>

              <textarea
                id="listing-description"
                required
                name="description"
                value={form.description}
                onChange={handleChange}
                minLength={20}
                maxLength={5000}
                rows={5}
                placeholder="Describe your offering, its features, benefits and intended customers..."
                disabled={loading}
                className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {form.description.length}/5000 characters
              </p>
            </div>

            <div>
              <label
                htmlFor="listing-price"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Price (optional)
              </label>

              <div className="relative">
                <IndianRupee
                  size={17}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="listing-price"
                  type="number"
                  name="price"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="15000"
                  disabled={loading}
                  className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                />
              </div>

              <p className="mt-1 text-xs text-slate-400">
                Leave blank if the price is decided through discussion.
              </p>
            </div>

            <div>
              <label
                htmlFor="listing-currency"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Currency
              </label>

              <select
                id="listing-currency"
                name="currency"
                value={form.currency}
                onChange={handleChange}
                disabled={loading}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500 disabled:bg-slate-50"
              >
                <option value="INR">INR - Indian Rupee</option>
                <option value="USD">USD - US Dollar</option>
                <option value="EUR">EUR - Euro</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="listing-image"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
              >
                <ImageIcon size={17} />
                Image URL (optional)
              </label>

              <input
                id="listing-image"
                type="url"
                name="image_url"
                value={form.image_url}
                onChange={handleChange}
                placeholder="https://example.com/product-image.jpg"
                disabled={loading}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />

              <p className="mt-1 text-xs text-slate-400">
                Use a publicly accessible HTTP or HTTPS image URL.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
            <Link
              to="/market-connect"
              className={`rounded-xl border border-slate-200 px-6 py-3 text-center text-sm font-semibold text-slate-600 hover:bg-slate-50 ${
                loading ? "pointer-events-none opacity-50" : ""
              }`}
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle className="animate-spin" size={18} />
                  Publishing...
                </>
              ) : (
                <>
                  <CheckCircle2 size={18} />
                  Publish Listing
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
