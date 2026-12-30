
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Package,
  Pencil,
  Trash2,
  RefreshCw,
  IndianRupee,
  X,
  Save,
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import api from "../services/api";

const CURRENCIES = ["INR", "USD", "EUR"];

function formatPrice(price, currency = "INR") {
  if (price === null || price === undefined || price === "") {
    return "Contact for price";
  }

  const amount = Number(price);

  if (!Number.isFinite(amount)) {
    return "Price unavailable";
  }

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

function normalizeListings(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

function getErrorMessage(error, fallback) {
  const detail = error.response?.data?.detail;

  if (typeof detail === "string") return detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg || "Invalid input").join(", ");
  }

  return fallback;
}

function SummaryCard({ label, value, icon, color }) {
  const styles = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-bold text-slate-900">{value}</p>
        </div>
        <div className={`rounded-xl p-3 ${styles[color]}`}>{icon}</div>
      </div>
    </div>
  );
}

export default function MyListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [filter, setFilter] = useState("all");

  const loadListings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/marketplace/listings/me");
      setListings(normalizeListings(response.data));
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to load your listings. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const counts = useMemo(() => ({
    total: listings.length,
    active: listings.filter((item) => item.is_active).length,
    inactive: listings.filter((item) => !item.is_active).length,
  }), [listings]);

  const filteredListings = useMemo(() => {
    if (filter === "active") {
      return listings.filter((item) => item.is_active);
    }

    if (filter === "inactive") {
      return listings.filter((item) => !item.is_active);
    }

    return listings;
  }, [listings, filter]);

  const closeEditor = () => {
    if (!saving) setEditing(null);
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Permanently delete "${item.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setBusyId(item.id);
      setError("");
      setSuccess("");

      await api.delete(`/marketplace/listings/${item.id}`);

      setListings((previous) =>
        previous.filter((listing) => listing.id !== item.id)
      );

      setSuccess("Listing deleted successfully.");
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to delete this listing.")
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdate = async (event) => {
    event.preventDefault();

    if (!editing || saving) return;

    const name = editing.name?.trim() || "";
    const category = editing.category?.trim() || "";
    const description = editing.description?.trim() || "";
    const priceText =
      editing.price === null || editing.price === undefined
        ? ""
        : String(editing.price).trim();

    if (name.length < 2) {
      setError("Listing name must contain at least 2 characters.");
      return;
    }

    if (category.length < 2) {
      setError("Category must contain at least 2 characters.");
      return;
    }

    if (description.length < 20) {
      setError("Description must contain at least 20 characters.");
      return;
    }

    if (priceText !== "" && (
      !Number.isFinite(Number(priceText)) || Number(priceText) < 0
    )) {
      setError("Enter a valid price greater than or equal to zero.");
      return;
    }

    const imageUrl = editing.image_url?.trim() || null;

    if (imageUrl) {
      try {
        const parsedUrl = new URL(imageUrl);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          throw new Error("Invalid URL protocol");
        }
      } catch {
        setError("Enter a valid image URL beginning with http:// or https://.");
        return;
      }
    }

    const payload = {
      name,
      listing_type: editing.listing_type,
      category,
      description,
      price: priceText === "" ? null : Number(priceText),
      currency: editing.currency || "INR",
      image_url: imageUrl,
    };

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await api.put(
        `/marketplace/listings/${editing.id}`,
        payload
      );

      setListings((previous) =>
        previous.map((item) =>
          item.id === editing.id ? response.data : item
        )
      );

      setEditing(null);
      setSuccess("Listing updated successfully.");
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to update your listing.")
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (item) => {
    try {
      setBusyId(item.id);
      setError("");
      setSuccess("");

      const response = await api.put(
        `/marketplace/listings/${item.id}`,
        { is_active: !item.is_active }
      );

      setListings((previous) =>
        previous.map((listing) =>
          listing.id === item.id ? response.data : listing
        )
      );

      setSuccess(
        response.data.is_active
          ? "Listing is now active and available in the marketplace."
          : "Listing has been deactivated and is no longer publicly visible."
      );
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to change listing status.")
      );
    } finally {
      setBusyId(null);
    }
  };

  const startEditing = (item) => {
    setError("");
    setSuccess("");
    setEditing({
      ...item,
      price: item.price ?? "",
      image_url: item.image_url ?? "",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-5 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link
            to="/market-connect"
            className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600"
          >
            <ArrowLeft size={18} />
            Back to Marketplace
          </Link>

          <span className="font-bold text-blue-700">Market Connect</span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-blue-600">
              Business Management
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              My Listings
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage the products and services published by your organization.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={loadListings}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <Link
              to="/market-connect/create"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
            >
              <Plus size={18} />
              Create Listing
            </Link>
          </div>
        </div>

        {success && (
          <div
            role="status"
            className="mt-6 flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700"
          >
            <span className="flex items-center gap-2">
              <CheckCircle size={18} />
              {success}
            </span>

            <button
              type="button"
              aria-label="Dismiss success message"
              onClick={() => setSuccess("")}
            >
              <X size={18} />
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <SummaryCard
            label="Total listings"
            value={counts.total}
            icon={<Package size={23} />}
            color="blue"
          />

          <SummaryCard
            label="Active listings"
            value={counts.active}
            icon={<Eye size={23} />}
            color="green"
          />

          <SummaryCard
            label="Inactive listings"
            value={counts.inactive}
            icon={<EyeOff size={23} />}
            color="amber"
          />
        </section>

        <section className="mt-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-900">
              Your published listings
            </h2>

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700"
              aria-label="Filter listings by status"
            >
              <option value="all">All listings</option>
              <option value="active">Active only</option>
              <option value="inactive">Inactive only</option>
            </select>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white py-20 text-slate-500">
              <RefreshCw className="animate-spin" size={24} />
              Loading your listings...
            </div>
          ) : listings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
              <Package className="mx-auto text-slate-400" size={42} />

              <h2 className="mt-4 text-lg font-bold text-slate-800">
                No listings yet
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Publish your first product or service to make it discoverable.
              </p>

              <Link
                to="/market-connect/create"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
              >
                <Plus size={17} />
                Publish your first listing
              </Link>
            </div>
          ) : filteredListings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
              <Package className="mx-auto text-slate-300" size={38} />
              <p className="mt-3 font-semibold text-slate-700">
                No {filter} listings found.
              </p>
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="mt-4 text-sm font-semibold text-blue-600 hover:underline"
              >
                Show all listings
              </button>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {filteredListings.map((item) => {
                const isBusy = busyId === item.id;

                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                          {item.category}
                        </span>

                        <h3 className="mt-4 break-words text-lg font-bold text-slate-900">
                          {item.name}
                        </h3>

                        <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm leading-6 text-slate-500">
                          {item.description}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                          item.is_active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>

                    {item.image_url && (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                        className="mt-4 max-h-48 w-full rounded-xl bg-slate-50 object-cover"
                      />
                    )}

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        {item.listing_type}
                      </span>

                      <span className="flex items-center gap-1 font-bold text-slate-800">
                        {item.price !== null && item.price !== undefined ? (
                          <>
                            {item.currency === "INR" && (
                              <IndianRupee size={15} />
                            )}
                            {formatPrice(item.price, item.currency)}
                          </>
                        ) : (
                          "Contact for price"
                        )}
                      </span>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={isBusy || saving}
                        onClick={() => startEditing(item)}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      <button
                        type="button"
                        disabled={isBusy || saving}
                        onClick={() => toggleActive(item)}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                      >
                        {isBusy ? (
                          <RefreshCw size={14} className="animate-spin" />
                        ) : item.is_active ? (
                          <EyeOff size={14} />
                        ) : (
                          <Eye size={14} />
                        )}
                        {item.is_active ? "Deactivate" : "Activate"}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy || saving}
                        onClick={() => handleDelete(item)}
                        className="ml-auto inline-flex items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-listing-title"
        >
          <form
            onSubmit={handleUpdate}
            className="my-8 w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2
                id="edit-listing-title"
                className="text-xl font-bold text-slate-900"
              >
                Edit Listing
              </h2>

              <button
                type="button"
                disabled={saving}
                onClick={closeEditor}
                aria-label="Close edit listing"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="edit-listing-name"
                  className="mb-1 block text-sm font-semibold text-slate-700"
                >
                  Listing name
                </label>
                <input
                  id="edit-listing-name"
                  required
                  minLength={2}
                  maxLength={200}
                  value={editing.name || ""}
                  onChange={(event) =>
                    setEditing({ ...editing, name: event.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-listing-type"
                  className="mb-1 block text-sm font-semibold text-slate-700"
                >
                  Listing type
                </label>
                <select
                  id="edit-listing-type"
                  required
                  value={editing.listing_type}
                  onChange={(event) =>
                    setEditing({
                      ...editing,
                      listing_type: event.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3"
                >
                  <option value="product">Product</option>
                  <option value="service">Service</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="edit-listing-category"
                  className="mb-1 block text-sm font-semibold text-slate-700"
                >
                  Category
                </label>
                <input
                  id="edit-listing-category"
                  required
                  minLength={2}
                  maxLength={150}
                  value={editing.category || ""}
                  onChange={(event) =>
                    setEditing({ ...editing, category: event.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-listing-description"
                  className="mb-1 block text-sm font-semibold text-slate-700"
                >
                  Description
                </label>
                <textarea
                  id="edit-listing-description"
                  required
                  minLength={20}
                  maxLength={5000}
                  rows={4}
                  value={editing.description || ""}
                  onChange={(event) =>
                    setEditing({
                      ...editing,
                      description: event.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="edit-listing-price"
                    className="mb-1 block text-sm font-semibold text-slate-700"
                  >
                    Price (optional)
                  </label>
                  <input
                    id="edit-listing-price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={editing.price ?? ""}
                    onChange={(event) =>
                      setEditing({ ...editing, price: event.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                    placeholder="Enter price"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-listing-currency"
                    className="mb-1 block text-sm font-semibold text-slate-700"
                  >
                    Currency
                  </label>
                  <select
                    id="edit-listing-currency"
                    value={editing.currency || "INR"}
                    onChange={(event) =>
                      setEditing({ ...editing, currency: event.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3"
                  >
                    {CURRENCIES.map((currency) => (
                      <option key={currency} value={currency}>
                        {currency}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-listing-image"
                  className="mb-1 block text-sm font-semibold text-slate-700"
                >
                  Image URL (optional)
                </label>
                <input
                  id="edit-listing-image"
                  type="url"
                  value={editing.image_url ?? ""}
                  onChange={(event) =>
                    setEditing({ ...editing, image_url: event.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
                  placeholder="https://example.com/image.jpg"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={closeEditor}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {saving ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
