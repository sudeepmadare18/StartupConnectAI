
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Store,
  Package,
  BriefcaseBusiness,
  MapPin,
  RefreshCw,
  LayoutDashboard,
  X,
  MessageSquare,
  Send,
  BadgeCheck,
  Building2,
  ArrowRight,
  SlidersHorizontal,
  ExternalLink,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext.jsx";
import { Link, useNavigate } from "react-router-dom";

const MARKETPLACE_ROLES = ["customer", "startup", "business_organization"];
const ENQUIRY_ROLES = ["customer", "business_organization"];
const PUBLISH_ROLES = ["startup", "business_organization"];

const formatPrice = (price, currency = "INR") => {
  if (price === null || price === undefined || price === "") {
    return "Contact for pricing";
  }

  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 2,
    }).format(Number(price));
  } catch {
    return `${currency || "INR"} ${price}`;
  }
};

const getProvider = (listing) => listing?.provider || null;

export default function MarketConnect() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const canEnquire = ENQUIRY_ROLES.includes(user?.role);
  const canPublish = PUBLISH_ROLES.includes(user?.role);

  const [listings, setListings] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [listingType, setListingType] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedListing, setSelectedListing] = useState(null);
  const [modalMode, setModalMode] = useState("details");

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [enquiryError, setEnquiryError] = useState("");
  const [enquirySuccess, setEnquirySuccess] = useState(false);

  const loadListings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/marketplace/listings");

      const data = Array.isArray(response.data)
        ? response.data
        : [];

      setListings(data.filter((item) => item?.is_active));
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Marketplace listings could not be loaded. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadListings();
  }, []);

  const categories = useMemo(() => {
    const values = listings
      .map((item) => item.category)
      .filter((value) => typeof value === "string" && value.trim());

    return ["All", ...new Set(values.sort((a, b) => a.localeCompare(b)))];
  }, [listings]);

  const filteredListings = useMemo(() => {
    const term = search.trim().toLowerCase();

    return listings.filter((item) => {
      const provider = getProvider(item);

      const searchableValues = [
        item.name,
        item.description,
        item.category,
        item.listing_type,
        provider?.business_name,
        provider?.business_type,
        provider?.industry,
        provider?.location,
      ];

      const matchesSearch =
        !term ||
        searchableValues.some((value) =>
          String(value || "").toLowerCase().includes(term)
        );

      const matchesCategory =
        category === "All" || item.category === category;

      const matchesType =
        listingType === "All" || item.listing_type === listingType;

      return matchesSearch && matchesCategory && matchesType;
    });
  }, [listings, search, category, listingType]);

  const productCount = listings.filter(
    (item) => item.listing_type === "product"
  ).length;

  const serviceCount = listings.filter(
    (item) => item.listing_type === "service"
  ).length;

  const openDetails = (listing) => {
    setSelectedListing(listing);
    setModalMode("details");
    setEnquiryError("");
    setEnquirySuccess(false);
  };

  const openEnquiryForm = (listing) => {
    setSelectedListing(listing);
    setModalMode("enquiry");
    setSubject(`Enquiry about ${listing.name}`);
    setMessage("");
    setEnquiryError("");
    setEnquirySuccess(false);
  };

  const closeModal = () => {
    if (sending) return;

    setSelectedListing(null);
    setModalMode("details");
    setSubject("");
    setMessage("");
    setEnquiryError("");
    setEnquirySuccess(false);
  };

  const submitEnquiry = async (event) => {
    event.preventDefault();

    if (!selectedListing) return;

    if (subject.trim().length < 3) {
      setEnquiryError("Please enter a subject with at least 3 characters.");
      return;
    }

    if (message.trim().length < 10) {
      setEnquiryError("Please provide at least 10 characters in your message.");
      return;
    }

    try {
      setSending(true);
      setEnquiryError("");

      await api.post("/customer-enquiries/", {
        listing_id: selectedListing.id,
        subject: subject.trim(),
        message: message.trim(),
      });

      setEnquirySuccess(true);
      setSubject("");
      setMessage("");
    } catch (err) {
      const detail = err.response?.data?.detail;

      setEnquiryError(
        typeof detail === "string"
          ? detail
          : "Unable to submit your enquiry. Please try again."
      );
    } finally {
      setSending(false);
    }
  };

  if (!MARKETPLACE_ROLES.includes(user?.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <Store className="mx-auto text-slate-400" size={38} />
          <h2 className="mt-4 text-xl font-bold text-slate-900">
            Marketplace access unavailable
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Your current account role does not have access to Market Connect.
          </p>
          <Link
            to="/dashboard"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
          >
            <LayoutDashboard size={17} />
            Return to dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* HEADER */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-4 backdrop-blur sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2.5 text-white">
              <Store size={23} />
            </div>

            <div>
              <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
                Market Connect
              </h1>
              <p className="text-xs text-slate-500">
                Startup Connect AI
              </p>
            </div>
          </div>

          <Link
            to="/dashboard"
            className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 sm:px-4"
          >
            <LayoutDashboard size={17} />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
        {/* HERO */}
        <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-blue-700 to-indigo-800 p-7 text-white shadow-sm sm:p-10 lg:p-12">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold tracking-wide text-blue-50">
              BUSINESS MARKETPLACE
            </span>

            <h2 className="mt-5 text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              Discover products.
              <br />
              Connect with providers.
            </h2>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-100 sm:text-base">
              Explore products and professional services published by
              startups and business organizations. Review provider
              information and contact the organization about an offering.
            </p>

            {canPublish && (
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/market-connect/create"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
                >
                  <Plus size={18} />
                  Publish listing
                </Link>

                <Link
                  to="/market-connect/my-listings"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  <Package size={17} />
                  Manage my listings
                </Link>
              </div>
            )}

            {canEnquire && (
              <p className="mt-7 text-sm font-medium text-blue-100">
                Find an offering, review its provider and send a specific
                business enquiry.
              </p>
            )}
          </div>
        </section>

        {/* MARKETPLACE COUNTS */}
        <section className="mt-7 grid gap-4 sm:grid-cols-3">
          <StatCard
            icon={<Package className="text-blue-600" size={22} />}
            value={productCount}
            label="Active products"
          />

          <StatCard
            icon={<BriefcaseBusiness className="text-indigo-600" size={22} />}
            value={serviceCount}
            label="Active services"
          />

          <StatCard
            icon={<Store className="text-emerald-600" size={22} />}
            value={listings.length}
            label="Active listings"
          />
        </section>

        {/* MARKETPLACE DISCOVERY */}
        <section className="mt-10">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="text-sm font-bold tracking-wide text-blue-600">
                EXPLORE MARKETPLACE
              </p>

              <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                Products and services
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Search offerings and discover the organizations behind them.
              </p>
            </div>

            <div className="relative w-full lg:max-w-md">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                size={19}
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search offering, provider, industry or location..."
                aria-label="Search marketplace"
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* FILTERS */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 inline-flex items-center gap-2 text-sm font-semibold text-slate-600">
                <SlidersHorizontal size={16} />
                Filters
              </span>

              {["All", "product", "service"].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setListingType(type)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition ${
                    listingType === type
                      ? "bg-blue-600 text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-blue-300"
                  }`}
                >
                  {type === "All" ? "All types" : `${type}s`}
                </button>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    category === item
                      ? "bg-slate-900 text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-slate-400"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* RESULTS HEADER */}
          {!loading && !error && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-500">
                Showing{" "}
                <span className="font-bold text-slate-900">
                  {filteredListings.length}
                </span>{" "}
                {filteredListings.length === 1 ? "offering" : "offerings"}
              </p>

              {(search || category !== "All" || listingType !== "All") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setCategory("All");
                    setListingType("All");
                  }}
                  className="text-sm font-semibold text-blue-600 hover:text-blue-800"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}

          {/* LOADING */}
          {loading && (
            <div className="mt-8 flex min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white text-slate-500">
              <RefreshCw className="animate-spin text-blue-600" size={25} />
              <p className="text-sm font-medium">
                Loading marketplace offerings...
              </p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6">
              <div className="flex items-start gap-3">
                <Package className="mt-1 text-red-600" size={22} />
                <div>
                  <h3 className="font-bold text-red-900">
                    Marketplace could not be loaded
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-red-700">
                    {error}
                  </p>

                  <button
                    type="button"
                    onClick={loadListings}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800"
                  >
                    <RefreshCw size={16} />
                    Try again
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* EMPTY */}
          {!loading && !error && filteredListings.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
                <Package className="text-slate-400" size={28} />
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                {listings.length === 0
                  ? "No active offerings yet"
                  : "No matching offerings found"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                {listings.length === 0
                  ? "When startups and organizations publish products or services, they will appear here."
                  : "Try changing your search phrase or clearing one or more filters."}
              </p>

              {(search || category !== "All" || listingType !== "All") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setCategory("All");
                    setListingType("All");
                  }}
                  className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}

          {/* LISTING CARDS */}
          {!loading && !error && filteredListings.length > 0 && (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredListings.map((item) => {
                const provider = getProvider(item);

                return (
                  <article
                    key={item.id}
                    className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg"
                  >
                    <div className="relative flex h-44 items-center justify-center overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.name || "Marketplace offering"}
                          loading="lazy"
                          className="h-full w-full object-cover"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <Package size={45} className="text-blue-300" />
                      )}

                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold capitalize text-slate-700 shadow-sm">
                        {item.listing_type || "Offering"}
                      </span>

                      {provider?.is_verified && (
                        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-emerald-700 shadow-sm">
                          <BadgeCheck size={14} />
                          Verified provider
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        {item.category || "Uncategorized"}
                      </span>

                      <h3 className="mt-3 break-words text-lg font-bold text-slate-900">
                        {item.name}
                      </h3>

                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">
                        {item.description}
                      </p>

                      {/* PROVIDER */}
                      <div className="mt-5 rounded-xl bg-slate-50 p-3">
                        <div className="flex items-start gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500">
                            <Building2 size={18} />
                          </div>

                          <div className="min-w-0">
                            <p className="break-words text-sm font-bold text-slate-800">
                              {provider?.business_name || "Provider information unavailable"}
                            </p>

                            {provider?.industry && (
                              <p className="mt-0.5 text-xs text-slate-500">
                                {provider.industry}
                              </p>
                            )}

                            {provider?.business_type && (
                              <p className="mt-0.5 text-xs text-slate-400">
                                {provider.business_type}
                              </p>
                            )}
                          </div>
                        </div>

                        {provider?.location && (
                          <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                            <MapPin size={14} className="shrink-0" />
                            <span>{provider.location}</span>
                          </div>
                        )}
                      </div>

                      {/* PRICE */}
                      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                        <div>
                          <p className="text-xs text-slate-400">
                            Listed price
                          </p>
                          <p className="mt-1 text-base font-bold text-slate-900">
                            {formatPrice(item.price, item.currency)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => openDetails(item)}
                          className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800"
                        >
                          View details
                          <ArrowRight size={15} />
                        </button>
                      </div>

                      {canEnquire && (
                        <button
                          type="button"
                          onClick={() => openEnquiryForm(item)}
                          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                        >
                          <MessageSquare size={17} />
                          Send enquiry
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* LISTING DETAILS / ENQUIRY MODAL */}
      {selectedListing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="marketplace-modal-title"
            className="my-auto max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                  {modalMode === "details"
                    ? "Offering details"
                    : "Business enquiry"}
                </p>

                <h2
                  id="marketplace-modal-title"
                  className="mt-2 break-words text-xl font-bold text-slate-900 sm:text-2xl"
                >
                  {selectedListing.name}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {selectedListing.category} · {selectedListing.listing_type}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={sending}
                className="shrink-0 rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                aria-label="Close dialog"
              >
                <X size={21} />
              </button>
            </div>

            {enquirySuccess ? (
              <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
                <div className="flex items-center gap-2 text-emerald-800">
                  <BadgeCheck size={21} />
                  <p className="font-bold">
                    Enquiry submitted successfully
                  </p>
                </div>

                <p className="mt-2 text-sm leading-6 text-emerald-700">
                  Your enquiry has been recorded. You can track its status
                  and continue the conversation from My Enquiries.
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-xl border border-emerald-300 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
                  >
                    Continue browsing
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate("/market-connect/my-enquiries")}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
                  >
                    View my enquiries
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            ) : modalMode === "details" ? (
              <div className="mt-6">
                {selectedListing.image_url && (
                  <img
                    src={selectedListing.image_url}
                    alt={selectedListing.name}
                    className="max-h-64 w-full rounded-xl bg-slate-50 object-contain"
                  />
                )}

                <div className="mt-5">
                  <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
                    {selectedListing.description}
                  </p>
                </div>

                <div className="mt-5 rounded-xl border border-slate-200 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Provider organization
                  </p>

                  <p className="mt-2 text-base font-bold text-slate-900">
                    {getProvider(selectedListing)?.business_name ||
                      "Provider information unavailable"}
                  </p>

                  {getProvider(selectedListing)?.industry && (
                    <p className="mt-1 text-sm text-slate-600">
                      {getProvider(selectedListing).industry}
                    </p>
                  )}

                  {getProvider(selectedListing)?.location && (
                    <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                      <MapPin size={15} />
                      {getProvider(selectedListing).location}
                    </p>
                  )}

                  {getProvider(selectedListing)?.is_verified && (
                    <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                      <BadgeCheck size={17} />
                      Verified provider
                    </p>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
                  <div>
                    <p className="text-xs text-slate-400">Listed price</p>
                    <p className="mt-1 text-xl font-bold text-slate-900">
                      {formatPrice(
                        selectedListing.price,
                        selectedListing.currency
                      )}
                    </p>
                  </div>

                  {canEnquire && (
                    <button
                      type="button"
                      onClick={() => {
                        setModalMode("enquiry");
                        setSubject(`Enquiry about ${selectedListing.name}`);
                        setMessage("");
                        setEnquiryError("");
                      }}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
                    >
                      <MessageSquare size={17} />
                      Send enquiry
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={submitEnquiry} className="mt-6 space-y-5">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Enquiry recipient
                  </p>
                  <p className="mt-1 font-bold text-slate-900">
                    {getProvider(selectedListing)?.business_name ||
                      "Provider information unavailable"}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    About: {selectedListing.name}
                  </p>
                </div>

                {enquiryError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                  >
                    {enquiryError}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="enquiry-subject"
                    className="mb-2 block text-sm font-bold text-slate-700"
                  >
                    Subject *
                  </label>

                  <input
                    id="enquiry-subject"
                    value={subject}
                    onChange={(event) => setSubject(event.target.value)}
                    required
                    minLength={3}
                    maxLength={200}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    placeholder="Enter your enquiry subject"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enquiry-message"
                    className="mb-2 block text-sm font-bold text-slate-700"
                  >
                    Your message *
                  </label>

                  <textarea
                    id="enquiry-message"
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    required
                    minLength={10}
                    maxLength={5000}
                    rows={6}
                    className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    placeholder="Describe your requirements, questions or expected specifications..."
                  />

                  <p className="mt-1 text-right text-xs text-slate-400">
                    {message.length}/5000 characters
                  </p>
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                  Submitting an enquiry starts a business conversation. It
                  does not create a purchase order, payment or contract.
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {sending ? (
                    <RefreshCw className="animate-spin" size={17} />
                  ) : (
                    <Send size={17} />
                  )}
                  {sending ? "Submitting enquiry..." : "Submit enquiry"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, value, label }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50">
        {icon}
      </div>

      <p className="mt-3 text-2xl font-bold text-slate-900">
        {value}
      </p>

      <p className="mt-1 text-sm text-slate-500">
        {label}
      </p>
    </div>
  );
}
