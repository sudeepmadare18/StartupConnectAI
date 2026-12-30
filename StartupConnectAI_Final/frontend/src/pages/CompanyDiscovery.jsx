
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Building2,
  MapPin,
  BriefcaseBusiness,
  ShieldCheck,
  ShieldAlert,
  RefreshCw,
  Filter,
  Globe,
  Mail,
  Phone,
  ArrowUpRight,
  LayoutDashboard,
  X,
  AlertCircle,
  Users,
  UserPlus,
  CheckCircle2,
  Clock3,
  XCircle,
} from "lucide-react";

import { discoverBusinessProfiles } from "../services/businessProfileService";
import {
  addMemberCompany,
  getMemberCompanies,
} from "../services/memberCompanyService";

function getErrorMessage(error, fallback) {
  const detail = error.response?.data?.detail;

  if (typeof detail === "string") return detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg || "Invalid input").join(", ");
  }

  return fallback;
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function membershipLabel(record) {
  if (!record) return null;

  if (record.membership_status === "active") {
    return "Active member";
  }

  if (record.membership_status === "suspended") {
    return "Membership suspended";
  }

  if (record.membership_status === "rejected") {
    return "Membership rejected";
  }

  if (record.request_origin === "company_request") {
    return "Company requested membership";
  }

  if (record.company_response === "accepted") {
    return "Invitation accepted";
  }

  if (record.company_response === "declined") {
    return "Invitation declined";
  }

  return "Invitation pending";
}

function membershipStyle(record) {
  if (!record) return "";

  if (record.membership_status === "active") {
    return "bg-emerald-50 text-emerald-700";
  }

  if (record.membership_status === "rejected" ||
      record.company_response === "declined") {
    return "bg-red-50 text-red-700";
  }

  if (record.company_response === "accepted") {
    return "bg-blue-50 text-blue-700";
  }

  return "bg-amber-50 text-amber-700";
}

export default function CompanyDiscovery() {
  const [companies, setCompanies] = useState([]);
  const [membershipRecords, setMembershipRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [membershipLoading, setMembershipLoading] = useState(true);
  const [error, setError] = useState("");
  const [membershipError, setMembershipError] = useState("");

  const [search, setSearch] = useState("");
  const [industry, setIndustry] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [location, setLocation] = useState("");

  const [selectedCompany, setSelectedCompany] = useState(null);
  const [invitingId, setInvitingId] = useState(null);
  const [invitationMessage, setInvitationMessage] = useState("");
  const [invitationError, setInvitationError] = useState("");

  const loadCompanies = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await discoverBusinessProfiles({
        search,
        industry,
        business_type: businessType,
        location,
        skip: 0,
        limit: 100,
      });

      setCompanies(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to load companies. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  }, [search, industry, businessType, location]);

  const loadMemberships = useCallback(async () => {
    try {
      setMembershipLoading(true);
      setMembershipError("");

      const data = await getMemberCompanies();

      setMembershipRecords(Array.isArray(data) ? data : []);
    } catch (err) {
      setMembershipError(
        getErrorMessage(
          err,
          "Unable to load existing membership records. Invitation status may be unavailable."
        )
      );
    } finally {
      setMembershipLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadCompanies();
    }, 350);

    return () => clearTimeout(timer);
  }, [loadCompanies]);

  useEffect(() => {
    loadMemberships();
  }, [loadMemberships]);

  const membershipByCompany = useMemo(() => {
    const map = new Map();

    membershipRecords.forEach((record) => {
      if (record.business_profile_id) {
        map.set(record.business_profile_id, record);
      }
    });

    return map;
  }, [membershipRecords]);

  const filterOptions = useMemo(() => {
    const industries = [
      ...new Set(
        companies
          .map((company) => company.industry?.trim())
          .filter(Boolean)
      ),
    ];

    const types = [
      ...new Set(
        companies
          .map((company) => company.business_type?.trim())
          .filter(Boolean)
      ),
    ];

    return { industries, types };
  }, [companies]);

  const clearFilters = () => {
    setSearch("");
    setIndustry("");
    setBusinessType("");
    setLocation("");
  };

  const hasFilters = Boolean(search || industry || businessType || location);

  const handleInvite = async (company) => {
    if (!company?.id || invitingId || membershipLoading) return;

    if (membershipByCompany.has(company.id)) {
      setInvitationError(
        "A membership record already exists for this company."
      );
      return;
    }

    try {
      setInvitingId(company.id);
      setInvitationMessage("");
      setInvitationError("");

      const record = await addMemberCompany({
        business_profile_id: company.id,
        notes: "Membership invitation sent through Company Discovery.",
      });

      setMembershipRecords((previous) => [
        record,
        ...previous.filter(
          (item) => item.business_profile_id !== company.id
        ),
      ]);

      setInvitationMessage(
        `Membership invitation sent to ${company.business_name}. The company must respond before your association can activate membership.`
      );
    } catch (err) {
      setInvitationError(
        getErrorMessage(
          err,
          "Unable to send the membership invitation. Please try again."
        )
      );

      // Refresh records after a failed request to catch a record
      // that may already have been created by another session.
      loadMemberships();
    } finally {
      setInvitingId(null);
    }
  };

  const refreshAll = () => {
    loadCompanies();
    loadMemberships();
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2.5 text-white">
              <Building2 size={23} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900">
                Company Discovery
              </h1>
              <p className="text-xs text-slate-500">
                Startup Connect AI · Industrial Association Connect
              </p>
            </div>
          </div>

          <Link
            to="/dashboard"
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 sm:px-4"
          >
            <LayoutDashboard size={17} />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-6 sm:py-10">
        <section className="overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 p-7 text-white shadow-lg md:p-11">
          <div className="max-w-3xl">
            <span className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold tracking-wide">
              INDUSTRIAL ASSOCIATION CONNECT · BUSINESS NETWORK
            </span>

            <h2 className="mt-5 text-3xl font-bold leading-tight md:text-4xl">
              Discover eligible companies.
              <br />
              Build your member network.
            </h2>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-100 md:text-base">
              Explore registered Member Company profiles, understand their
              capabilities and invite suitable companies to your verified
              industrial association.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3 text-sm text-blue-100">
              <span className="flex items-center gap-2">
                <Building2 size={17} />
                Eligible member companies
              </span>

              <span className="text-blue-300">•</span>

              <span className="flex items-center gap-2">
                <Users size={17} />
                Association network
              </span>
            </div>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-2">
            <Filter size={19} className="text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Find companies
            </h2>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Search registered businesses using the available filters.
          </p>

          <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <label
                htmlFor="company-search"
                className="mb-2 block text-xs font-bold text-slate-600"
              >
                COMPANY NAME
              </label>

              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="company-search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search company name..."
                  className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="industry-filter"
                className="mb-2 block text-xs font-bold text-slate-600"
              >
                INDUSTRY
              </label>

              <input
                id="industry-filter"
                list="industry-options"
                value={industry}
                onChange={(event) => setIndustry(event.target.value)}
                placeholder="e.g. Artificial Intelligence"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <datalist id="industry-options">
                {filterOptions.industries.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </div>

            <div>
              <label
                htmlFor="business-type-filter"
                className="mb-2 block text-xs font-bold text-slate-600"
              >
                BUSINESS TYPE
              </label>

              <input
                id="business-type-filter"
                list="business-type-options"
                value={businessType}
                onChange={(event) => setBusinessType(event.target.value)}
                placeholder="e.g. Member Company"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <datalist id="business-type-options">
                {filterOptions.types.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </div>

            <div>
              <label
                htmlFor="location-filter"
                className="mb-2 block text-xs font-bold text-slate-600"
              >
                LOCATION
              </label>

              <input
                id="location-filter"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="e.g. Karnataka"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-400">
              Results update automatically when filters change.
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
              >
                <X size={15} />
                Clear filters
              </button>
            )}
          </div>
        </section>

        {membershipError && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">
                Existing membership status could not be loaded.
              </p>
              <p className="mt-1">{membershipError}</p>
              <button
                type="button"
                onClick={loadMemberships}
                className="mt-2 font-bold underline"
              >
                Retry membership loading
              </button>
            </div>
          </div>
        )}

        <section className="mt-9">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-blue-600">
                BUSINESS DIRECTORY
              </p>

              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                Registered Companies
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Explore active business profiles in the ecosystem.
              </p>
            </div>

            <button
              type="button"
              onClick={refreshAll}
              disabled={loading || membershipLoading}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading || membershipLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {loading && (
            <div className="mt-7 flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white py-16 text-slate-500">
              <RefreshCw size={21} className="animate-spin" />
              Discovering registered companies...
            </div>
          )}

          {!loading && error && (
            <div className="mt-7 rounded-2xl border border-red-200 bg-red-50 p-6">
              <div className="flex items-center gap-2 font-bold text-red-800">
                <AlertCircle size={20} />
                Company discovery unavailable
              </div>

              <p className="mt-2 text-sm text-red-700">{error}</p>

              <button
                type="button"
                onClick={loadCompanies}
                className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && companies.length === 0 && (
            <div className="mt-7 rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
              <Building2 size={42} className="mx-auto text-slate-400" />

              <h3 className="mt-4 text-lg font-bold text-slate-800">
                No companies found
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                No active Member Company profiles match your current search.
                Try changing your filters.
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
              >
                Clear Filters
              </button>
            </div>
          )}

          {!loading && !error && companies.length > 0 && (
            <>
              <div className="mb-4 mt-6 flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-600">
                  {companies.length}{" "}
                  {companies.length === 1 ? "company" : "companies"} found
                </p>

                <span className="text-xs text-slate-400">
                  Active business profiles
                </span>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                {companies.map((company) => (
                  <CompanyCard
                    key={company.id}
                    company={company}
                    membership={membershipByCompany.get(company.id)}
                    onView={() => {
                      setSelectedCompany(company);
                      setInvitationMessage("");
                      setInvitationError("");
                    }}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      </main>

      {selectedCompany && (
        <CompanyDetailsModal
          company={selectedCompany}
          membership={membershipByCompany.get(selectedCompany.id)}
          onClose={() => {
            setSelectedCompany(null);
            setInvitationMessage("");
            setInvitationError("");
          }}
          onInvite={() => handleInvite(selectedCompany)}
          inviting={invitingId === selectedCompany.id}
          membershipLoading={membershipLoading}
          invitationMessage={invitationMessage}
          invitationError={invitationError}
        />
      )}
    </div>
  );
}

function CompanyCard({ company, membership, onView }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:shadow-lg sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <Building2 size={25} />
          </div>

          <div className="min-w-0">
            <h3 className="break-words text-lg font-bold text-slate-900">
              {company.business_name}
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {company.industry}
            </p>
          </div>
        </div>

        <VerificationBadge verified={company.is_verified} />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
          <BriefcaseBusiness size={13} />
          {company.business_type}
        </span>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
          <MapPin size={13} />
          {company.location}
        </span>
      </div>

      <p className="mt-5 line-clamp-3 text-sm leading-6 text-slate-600">
        {company.description}
      </p>

      {membership && (
        <div
          className={`mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ${membershipStyle(membership)}`}
        >
          {membership.membership_status === "active" ? (
            <CheckCircle2 size={14} />
          ) : membership.company_response === "declined" ? (
            <XCircle size={14} />
          ) : (
            <Clock3 size={14} />
          )}
          {membershipLabel(membership)}
        </div>
      )}

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div className="text-xs text-slate-400">
          Registered{" "}
          <span className="font-semibold text-slate-600">
            {formatDate(company.created_at)}
          </span>
        </div>

        <button
          type="button"
          onClick={onView}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
        >
          View Details
          <ArrowUpRight size={16} />
        </button>
      </div>
    </article>
  );
}

function CompanyDetailsModal({
  company,
  membership,
  onClose,
  onInvite,
  inviting,
  membershipLoading,
  invitationMessage,
  invitationError,
}) {
  const alreadyHasRecord = Boolean(membership);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="company-modal-title"
    >
      <div className="my-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Building2 size={26} />
            </div>

            <div className="min-w-0">
              <h2
                id="company-modal-title"
                className="break-words text-xl font-bold text-slate-900"
              >
                {company.business_name}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {company.industry}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
            aria-label="Close company details"
          >
            <X size={21} />
          </button>
        </div>

        <div className="mt-6">
          <VerificationBadge verified={company.is_verified} />
        </div>

        <div className="mt-6">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
            About the company
          </p>

          <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">
            {company.description || "No company description provided."}
          </p>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <DetailItem
            icon={<BriefcaseBusiness size={17} />}
            label="Business Type"
            value={company.business_type}
          />

          <DetailItem
            icon={<MapPin size={17} />}
            label="Location"
            value={company.location}
          />

          {company.contact_email && (
            <DetailItem
              icon={<Mail size={17} />}
              label="Contact Email"
              value={company.contact_email}
            />
          )}

          {company.contact_phone && (
            <DetailItem
              icon={<Phone size={17} />}
              label="Contact Phone"
              value={company.contact_phone}
            />
          )}

          {company.website && (
            <DetailItem
              icon={<Globe size={17} />}
              label="Website"
              value={company.website}
              link
            />
          )}
        </div>

        {membership && (
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
              Existing membership record
            </p>

            <p className="mt-2 text-sm font-bold text-slate-800">
              {membershipLabel(membership)}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Invitation and membership decisions are managed through Member
              Companies.
            </p>
          </div>
        )}

        {invitationMessage && (
          <div
            role="status"
            className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
          >
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            <p>{invitationMessage}</p>
          </div>
        )}

        {invitationError && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{invitationError}</p>
          </div>
        )}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onInvite}
            disabled={inviting || membershipLoading || alreadyHasRecord}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {inviting ? (
              <RefreshCw size={17} className="animate-spin" />
            ) : alreadyHasRecord ? (
              <CheckCircle2 size={17} />
            ) : (
              <UserPlus size={17} />
            )}

            {membershipLoading
              ? "Checking membership..."
              : alreadyHasRecord
                ? membershipLabel(membership)
                : inviting
                  ? "Sending invitation..."
                  : "Send membership invitation"}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
          >
            Close Details
          </button>
        </div>

        <p className="mt-3 text-xs leading-5 text-slate-400">
          Sending an invitation does not activate membership. The company must
          first accept it, after which the association can review and activate
          the membership.
        </p>
      </div>
    </div>
  );
}

function DetailItem({ icon, label, value, link = false }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <span className="mt-0.5 shrink-0 text-slate-400">{icon}</span>

      <div className="min-w-0">
        <p className="text-xs text-slate-400">{label}</p>

        {link ? (
          <a
            href={value}
            target="_blank"
            rel="noreferrer"
            className="mt-1 block break-all text-sm font-semibold text-blue-600 hover:underline"
          >
            {value}
          </a>
        ) : (
          <p className="mt-1 break-words text-sm font-semibold text-slate-700">
            {value || "Not provided"}
          </p>
        )}
      </div>
    </div>
  );
}

function VerificationBadge({ verified }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
        verified
          ? "bg-emerald-50 text-emerald-700"
          : "bg-amber-50 text-amber-700"
      }`}
    >
      {verified ? <ShieldCheck size={13} /> : <ShieldAlert size={13} />}
      {verified ? "Verified" : "Not Verified"}
    </span>
  );
}
