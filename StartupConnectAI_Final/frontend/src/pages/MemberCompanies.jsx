
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  Users,
  UserCheck,
  Clock3,
  Search,
  RefreshCw,
  LayoutDashboard,
  Plus,
  X,
  CheckCircle2,
  XCircle,
  PauseCircle,
  AlertCircle,
  CalendarDays,
  FileText,
  MapPin,
  Globe,
  BriefcaseBusiness,
  ShieldCheck,
  ShieldAlert,
  Mail,
  Phone,
} from "lucide-react";

import {
  getMemberCompanies,
  addMemberCompany,
  updateMemberCompany,
} from "../services/memberCompanyService";

const STATUSES = ["all", "pending", "active", "rejected", "suspended"];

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

function getResponseLabel(member) {
  if (member.request_origin === "company_request") {
    return "Company-initiated request";
  }

  if (member.company_response === "accepted") {
    return "Invitation accepted";
  }

  if (member.company_response === "declined") {
    return "Invitation declined";
  }

  return "Awaiting company response";
}

function getResponseStyle(member) {
  if (member.company_response === "accepted") {
    return "bg-emerald-50 text-emerald-700";
  }

  if (member.company_response === "declined") {
    return "bg-red-50 text-red-700";
  }

  return "bg-amber-50 text-amber-700";
}

export default function MemberCompanies() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showAddModal, setShowAddModal] = useState(false);
  const [businessProfileId, setBusinessProfileId] = useState("");
  const [notes, setNotes] = useState("");
  const [adding, setAdding] = useState(false);
  const [formError, setFormError] = useState("");

  const [updatingId, setUpdatingId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");

  const loadMembers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMemberCompanies();
      setMembers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to load member companies. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const statistics = useMemo(
    () => ({
      total: members.length,
      active: members.filter(
        (member) => member.membership_status === "active"
      ).length,
      pending: members.filter(
        (member) => member.membership_status === "pending"
      ).length,
      suspended: members.filter(
        (member) => member.membership_status === "suspended"
      ).length,
    }),
    [members]
  );

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return members.filter((member) => {
      const company = member.business_profile || {};

      const searchableText = [
        member.id,
        member.business_profile_id,
        member.notes,
        member.request_origin,
        member.company_response,
        company.business_name,
        company.business_type,
        company.industry,
        company.location,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        member.membership_status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [members, search, statusFilter]);

  const closeAddModal = () => {
    if (adding) return;

    setShowAddModal(false);
    setBusinessProfileId("");
    setNotes("");
    setFormError("");
  };

  const handleAddMember = async (event) => {
    event.preventDefault();

    if (adding) return;

    const profileId = businessProfileId.trim();

    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        profileId
      )
    ) {
      setFormError("Enter a valid business profile UUID.");
      return;
    }

    if (notes.trim().length > 1000) {
      setFormError("Membership notes cannot exceed 1000 characters.");
      return;
    }

    try {
      setAdding(true);
      setFormError("");

      await addMemberCompany({
        business_profile_id: profileId,
        notes: notes.trim() || null,
      });

      setShowAddModal(false);
      setBusinessProfileId("");
      setNotes("");
      setSuccess("Membership invitation created successfully.");

      await loadMembers();
    } catch (err) {
      setFormError(
        getErrorMessage(
          err,
          "Unable to add this company. Check the business profile ID and existing membership."
        )
      );
    } finally {
      setAdding(false);
    }
  };

  const handleStatusUpdate = async (member, newStatus) => {
    if (updatingId) return;

    if (
      newStatus === "active" &&
      member.company_response !== "accepted"
    ) {
      setActionError(
        "The company must accept the membership invitation before activation."
      );
      return;
    }

    const actionMessages = {
      active: "activate or reactivate",
      rejected: "reject",
      suspended: "suspend",
    };

    const confirmed = window.confirm(
      `Are you sure you want to ${actionMessages[newStatus]} this membership for ${
        member.business_profile?.business_name || "this company"
      }?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(member.id);
      setActionError("");
      setSuccess("");

      const updated = await updateMemberCompany(member.id, {
        membership_status: newStatus,
        notes: member.notes || null,
      });

      setMembers((previous) =>
        previous.map((item) => (item.id === member.id ? updated : item))
      );

      const messages = {
        active: "Membership activated successfully.",
        rejected: "Membership request rejected.",
        suspended: "Membership suspended successfully.",
      };

      setSuccess(messages[newStatus]);
    } catch (err) {
      setActionError(
        getErrorMessage(
          err,
          "Unable to update membership status."
        )
      );
    } finally {
      setUpdatingId(null);
    }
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
                Member Companies
              </h1>
              <p className="text-xs text-slate-500">
                Industrial Association Connect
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
              INDUSTRIAL ASSOCIATION MANAGEMENT
            </span>

            <h2 className="mt-5 text-3xl font-bold leading-tight md:text-4xl">
              Manage your industry network.
              <br />
              Build stronger connections.
            </h2>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-100 md:text-base">
              Review membership requests, respond to company decisions,
              activate accepted memberships and manage your association's
              member network.
            </p>

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="mt-7 flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
            >
              <Plus size={18} />
              Invite Member Company
            </button>
          </div>
        </section>

        {success && (
          <div
            role="status"
            className="mt-6 flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 size={18} />
              {success}
            </span>

            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label="Dismiss success message"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<Users className="text-blue-600" size={23} />}
            value={statistics.total}
            label="Total Membership Records"
          />

          <StatCard
            icon={<UserCheck className="text-emerald-600" size={23} />}
            value={statistics.active}
            label="Active Members"
          />

          <StatCard
            icon={<Clock3 className="text-amber-600" size={23} />}
            value={statistics.pending}
            label="Pending Memberships"
          />

          <StatCard
            icon={<PauseCircle className="text-red-500" size={23} />}
            value={statistics.suspended}
            label="Suspended Members"
          />
        </section>

        <section className="mt-10">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-semibold text-blue-600">
                ASSOCIATION MANAGEMENT
              </p>

              <h2 className="mt-2 text-2xl font-bold text-slate-900">
                Company Memberships
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Review each company's membership origin, response and current
                association status.
              </p>
            </div>

            <button
              type="button"
              onClick={loadMembers}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          <div className="mt-6 flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search company, industry, location or response..."
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter memberships by status"
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 outline-none focus:border-blue-500"
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status === "all"
                    ? "All Memberships"
                    : status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {actionError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              {actionError}
            </div>
          )}

          {loading && (
            <div className="mt-8 flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white py-16 text-slate-500">
              <RefreshCw className="animate-spin" size={21} />
              Loading member companies...
            </div>
          )}

          {!loading && error && (
            <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6">
              <div className="flex items-center gap-2 font-bold text-amber-800">
                <AlertCircle size={20} />
                Membership data unavailable
              </div>

              <p className="mt-2 text-sm text-amber-700">{error}</p>

              <button
                type="button"
                onClick={loadMembers}
                className="mt-4 rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"
              >
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && filteredMembers.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
              <Building2 size={38} className="mx-auto text-slate-400" />

              <h3 className="mt-4 font-bold text-slate-800">
                {members.length === 0
                  ? "No member companies yet"
                  : "No matching memberships"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                {members.length === 0
                  ? "Invite an existing Member Company or wait for a company-initiated membership request."
                  : "Try changing your search term or membership status filter."}
              </p>

              {members.length === 0 && (
                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
                >
                  <Plus size={17} />
                  Invite First Company
                </button>
              )}
            </div>
          )}

          {!loading && !error && filteredMembers.length > 0 && (
            <div className="mt-6 grid gap-5 lg:grid-cols-2">
              {filteredMembers.map((member) => {
                const company = member.business_profile || {};

                return (
                  <article
                    key={member.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:shadow-lg"
                  >
                    <div className="border-b border-slate-100 p-5 sm:p-6">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                            <Building2 size={25} />
                          </div>

                          <div className="min-w-0">
                            <h3 className="break-words text-lg font-bold text-slate-900">
                              {company.business_name ||
                                "Company name unavailable"}
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                              {company.industry || "Industry not specified"}
                            </p>

                            <p className="mt-2 text-xs font-semibold text-slate-400">
                              Membership #{member.id}
                            </p>
                          </div>
                        </div>

                        <StatusBadge status={member.membership_status} />
                      </div>

                      <div className="mt-5 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                          <BriefcaseBusiness size={13} />
                          {company.business_type || "Business"}
                        </span>

                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                            company.is_verified
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {company.is_verified ? (
                            <ShieldCheck size={13} />
                          ) : (
                            <ShieldAlert size={13} />
                          )}
                          {company.is_verified
                            ? "Verified Business"
                            : "Not Verified"}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-4 p-5 sm:p-6">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                          Company Overview
                        </p>

                        <p className="mt-2 text-sm leading-6 text-slate-600">
                          {company.description ||
                            "No company description available."}
                        </p>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <InfoItem
                          icon={<MapPin size={16} />}
                          label="Location"
                          value={company.location || "Not specified"}
                        />

                        <InfoItem
                          icon={<CalendarDays size={16} />}
                          label="Member Since"
                          value={
                            member.joined_at
                              ? formatDate(member.joined_at)
                              : "Not yet joined"
                          }
                        />

                        {company.contact_email && (
                          <InfoItem
                            icon={<Mail size={16} />}
                            label="Email"
                            value={company.contact_email}
                          />
                        )}

                        {company.contact_phone && (
                          <InfoItem
                            icon={<Phone size={16} />}
                            label="Phone"
                            value={company.contact_phone}
                          />
                        )}

                        {company.website && (
                          <InfoItem
                            icon={<Globe size={16} />}
                            label="Website"
                            value={company.website}
                            link
                          />
                        )}
                      </div>

                      <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                          Membership origin
                        </p>

                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {member.request_origin === "company_request"
                            ? "Company requested membership"
                            : "Association invitation"}
                        </p>

                        <p className="mt-3 text-xs font-bold uppercase tracking-wide text-slate-400">
                          Company response
                        </p>

                        <span
                          className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${getResponseStyle(member)}`}
                        >
                          {getResponseLabel(member)}
                        </span>

                        {member.responded_at && (
                          <p className="mt-2 text-xs text-slate-500">
                            Response date: {formatDate(member.responded_at)}
                          </p>
                        )}
                      </div>

                      <div className="grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                        <div>
                          <p className="text-xs text-slate-400">
                            Membership Created
                          </p>
                          <p className="mt-1 text-sm font-semibold text-slate-700">
                            {formatDate(member.created_at)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-400">
                            Business Profile ID
                          </p>
                          <p className="mt-1 break-all font-mono text-xs text-slate-500">
                            {member.business_profile_id}
                          </p>
                        </div>
                      </div>

                      {member.notes && (
                        <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                          <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                            <FileText size={14} />
                            Membership Notes
                          </p>

                          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                            {member.notes}
                          </p>
                        </div>
                      )}

                      <MembershipActions
                        member={member}
                        updating={updatingId === member.id}
                        onUpdate={handleStatusUpdate}
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-member-title"
        >
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                  Membership Management
                </p>

                <h2
                  id="add-member-title"
                  className="mt-2 text-xl font-bold text-slate-900"
                >
                  Invite Member Company
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Enter the existing Member Company's business profile ID.
                </p>
              </div>

              <button
                type="button"
                onClick={closeAddModal}
                disabled={adding}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                aria-label="Close invitation form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleAddMember} className="mt-6 space-y-5">
              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  {formError}
                </div>
              )}

              <div>
                <label
                  htmlFor="business-profile-id"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Business Profile ID *
                </label>

                <input
                  id="business-profile-id"
                  value={businessProfileId}
                  onChange={(event) => setBusinessProfileId(event.target.value)}
                  required
                  maxLength={36}
                  placeholder="Enter the business profile UUID"
                  disabled={adding}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 font-mono text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                />
              </div>

              <div>
                <label
                  htmlFor="membership-notes"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Membership Notes
                </label>

                <textarea
                  id="membership-notes"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  rows={4}
                  maxLength={1000}
                  disabled={adding}
                  placeholder="Add relevant membership information..."
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                />
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                <p className="text-sm font-semibold text-blue-800">
                  Invitation and approval process
                </p>

                <p className="mt-1 text-xs leading-5 text-blue-700">
                  The company must accept the invitation before the association
                  can activate membership. Sending an invitation does not
                  automatically make the company a member.
                </p>
              </div>

              <button
                type="submit"
                disabled={adding}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {adding ? (
                  <>
                    <RefreshCw size={17} className="animate-spin" />
                    Sending Invitation...
                  </>
                ) : (
                  <>
                    <Plus size={17} />
                    Send Membership Invitation
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function MembershipActions({ member, updating, onUpdate }) {
  const isPending = member.membership_status === "pending";
  const isActive = member.membership_status === "active";
  const isSuspended = member.membership_status === "suspended";
  const isRejected = member.membership_status === "rejected";

  const companyAccepted = member.company_response === "accepted";
  const companyDeclined = member.company_response === "declined";

  return (
    <div className="border-t border-slate-100 pt-4">
      {isPending && (
        <>
          {companyAccepted ? (
            <div className="mb-3 rounded-lg border border-emerald-100 bg-emerald-50 p-3 text-xs text-emerald-800">
              The company has accepted. Your association can now activate
              membership.
            </div>
          ) : companyDeclined ? (
            <div className="mb-3 rounded-lg border border-red-100 bg-red-50 p-3 text-xs text-red-700">
              The company declined this invitation. You cannot activate this
              membership.
            </div>
          ) : (
            <div className="mb-3 rounded-lg border border-amber-100 bg-amber-50 p-3 text-xs text-amber-800">
              Waiting for the company to accept or decline. Activation is
              unavailable until the company accepts.
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {companyAccepted && (
              <button
                type="button"
                onClick={() => onUpdate(member, "active")}
                disabled={updating}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <CheckCircle2 size={16} />
                Activate Membership
              </button>
            )}

            <button
              type="button"
              onClick={() => onUpdate(member, "rejected")}
              disabled={updating}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              <XCircle size={16} />
              Reject
            </button>
          </div>
        </>
      )}

      {isActive && (
        <button
          type="button"
          onClick={() => onUpdate(member, "suspended")}
          disabled={updating}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm font-bold text-amber-700 hover:bg-amber-100 disabled:opacity-50"
        >
          <PauseCircle size={16} />
          Suspend Membership
        </button>
      )}

      {isSuspended && companyAccepted && (
        <button
          type="button"
          onClick={() => onUpdate(member, "active")}
          disabled={updating}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          <CheckCircle2 size={16} />
          Reactivate Membership
        </button>
      )}

      {isSuspended && !companyAccepted && (
        <p className="text-xs text-slate-500">
          Reactivation is unavailable because the company has not accepted
          membership.
        </p>
      )}

      {isRejected && (
        <p className="text-xs text-slate-500">
          This membership record has been rejected.
        </p>
      )}

      {updating && (
        <div className="mt-3 flex items-center justify-center gap-2 text-xs text-slate-400">
          <RefreshCw size={14} className="animate-spin" />
          Updating membership...
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, value, label }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:shadow-md">
      {icon}

      <p className="mt-3 text-2xl font-bold text-slate-900">{value}</p>

      <p className="mt-1 text-sm text-slate-500">{label}</p>
    </div>
  );
}

function InfoItem({ icon, label, value, link = false }) {
  return (
    <div className="flex min-w-0 items-start gap-2.5">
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
            {value}
          </p>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    active: "bg-emerald-50 text-emerald-700",
    pending: "bg-amber-50 text-amber-700",
    rejected: "bg-red-50 text-red-700",
    suspended: "bg-slate-100 text-slate-600",
  };

  const icons = {
    active: <CheckCircle2 size={13} />,
    pending: <Clock3 size={13} />,
    rejected: <XCircle size={13} />,
    suspended: <PauseCircle size={13} />,
  };

  return (
    <span
      className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
        styles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {icons[status] || <AlertCircle size={13} />}
      {status
        ? status.charAt(0).toUpperCase() + status.slice(1)
        : "Unknown"}
    </span>
  );
}
