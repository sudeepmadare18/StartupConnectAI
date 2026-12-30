import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ClipboardCheck,
  RefreshCw,
  Search,
  FileText,
  CalendarDays,
  IndianRupee,
  Building2,
  Clock3,
  CheckCircle2,
  AlertCircle,
  Eye,
  X,
  Send,
  MessageSquare,
  Filter,
  Factory,
} from "lucide-react";

import {
  getAssociationSubmissions,
  reviewChallengeSubmission,
} from "../services/industrialChallengeService";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100";

const STATUS_OPTIONS = [
  "all",
  "submitted",
  "under_review",
  "accepted",
  "rejected",
];

const STATUS_LABELS = {
  submitted: "Submitted",
  under_review: "Under Review",
  accepted: "Accepted",
  rejected: "Rejected",
};

const getErrorMessage = (error, fallback) => {
  const detail = error.response?.data?.detail;

  if (typeof detail === "string") return detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }

  return fallback;
};

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getStatusStyle = (status) => {
  switch (status) {
    case "submitted":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "under_review":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "accepted":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "rejected":
      return "bg-red-50 text-red-700 border-red-200";
    default:
      return "bg-slate-50 text-slate-600 border-slate-200";
  }
};

export default function AssociationProposals() {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedProposal, setSelectedProposal] = useState(null);
  const [reviewStatus, setReviewStatus] = useState("under_review");
  const [feedback, setFeedback] = useState("");
  const [reviewing, setReviewing] = useState(false);

  const loadProposals = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAssociationSubmissions();
      setProposals(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to load challenge submissions. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProposals();
  }, [loadProposals]);

  const statistics = useMemo(
    () => ({
      total: proposals.length,
      submitted: proposals.filter(
        (item) => item.status === "submitted"
      ).length,
      underReview: proposals.filter(
        (item) => item.status === "under_review"
      ).length,
      accepted: proposals.filter(
        (item) => item.status === "accepted"
      ).length,
      rejected: proposals.filter(
        (item) => item.status === "rejected"
      ).length,
    }),
    [proposals]
  );

  const filteredProposals = useMemo(() => {
    const term = search.trim().toLowerCase();

    return proposals.filter((item) => {
      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;

      const searchableText = [
        item.proposal_title,
        item.solution_description,
        item.challenge_title,
        item.business_name,
        item.challenge_id,
        item.business_profile_id,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesStatus && searchableText.includes(term);
    });
  }, [proposals, search, statusFilter]);

  const openProposal = (proposal) => {
    setSelectedProposal(proposal);
    setReviewStatus(
      proposal.status === "submitted"
        ? "under_review"
        : proposal.status
    );
    setFeedback(proposal.association_feedback || "");
    setActionError("");
    setSuccessMessage("");
  };

  const closeProposal = () => {
    if (reviewing) return;

    setSelectedProposal(null);
    setFeedback("");
    setActionError("");
    setSuccessMessage("");
  };

  const handleReview = async (event) => {
    event.preventDefault();

    if (!selectedProposal) return;

    if (
      !["under_review", "accepted", "rejected"].includes(reviewStatus)
    ) {
      setActionError("Select a valid review status.");
      return;
    }

    if (
      ["accepted", "rejected"].includes(selectedProposal.status)
    ) {
      setActionError(
        "This submission has already received a final decision."
      );
      return;
    }

    try {
      setReviewing(true);
      setActionError("");
      setSuccessMessage("");

      const updated = await reviewChallengeSubmission(
        selectedProposal.id,
        {
          status: reviewStatus,
          association_feedback: feedback.trim() || null,
        }
      );

      setSuccessMessage(
        `Submission marked as ${STATUS_LABELS[reviewStatus]}.`
      );

      setProposals((previous) =>
        previous.map((item) =>
          item.id === selectedProposal.id
            ? { ...item, ...updated }
            : item
        )
      );

      setSelectedProposal((previous) =>
        previous
          ? { ...previous, ...updated }
          : null
      );
    } catch (err) {
      setActionError(
        getErrorMessage(
          err,
          "Unable to update submission review. Please try again."
        )
      );
    } finally {
      setReviewing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-violet-600">
              <ClipboardCheck size={19} />
              INDUSTRIAL ASSOCIATION CONNECT
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Challenge Submission Review
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Review solutions submitted by startups and member
              companies, evaluate their proposals and record decisions.
            </p>
          </div>

          <button
            type="button"
            onClick={loadProposals}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Submissions"
            value={statistics.total}
            icon={FileText}
            color="violet"
          />
          <StatCard
            title="Awaiting Review"
            value={statistics.submitted}
            icon={Clock3}
            color="blue"
          />
          <StatCard
            title="Under Review"
            value={statistics.underReview}
            icon={Eye}
            color="amber"
          />
          <StatCard
            title="Accepted"
            value={statistics.accepted}
            icon={CheckCircle2}
            color="emerald"
          />
        </div>

        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search company, challenge or submission..."
                className={`${inputClass} pl-11`}
              />
            </div>

            <div className="relative">
              <Filter
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                className={`${inputClass} pl-11`}
              >
                {STATUS_OPTIONS.map((item) => (
                  <option key={item} value={item}>
                    {item === "all"
                      ? "All Submission Statuses"
                      : STATUS_LABELS[item]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-5 md:grid-cols-2">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : filteredProposals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <FileText
              size={38}
              className="mx-auto mb-4 text-slate-300"
            />
            <h2 className="text-lg font-bold text-slate-800">
              No submissions found
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              {proposals.length === 0
                ? "No companies have submitted solutions to your association challenges yet."
                : "Try changing your search or status filter."}
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filteredProposals.map((proposal) => (
              <ProposalCard
                key={proposal.id}
                proposal={proposal}
                onOpen={() => openProposal(proposal)}
              />
            ))}
          </div>
        )}
      </div>

      {selectedProposal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6">
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 p-5 sm:p-6">
              <div className="pr-4">
                <span className="mb-2 inline-flex rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700">
                  {selectedProposal.challenge_title ||
                    `Challenge #${selectedProposal.challenge_id}`}
                </span>

                <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                  {selectedProposal.proposal_title}
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Submission #{selectedProposal.id}
                </p>
              </div>

              <button
                type="button"
                onClick={closeProposal}
                disabled={reviewing}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
                aria-label="Close submission"
              >
                <X size={21} />
              </button>
            </div>

            <div className="overflow-y-auto p-5 sm:p-6">
              {successMessage && (
                <div className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                  <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                  {successMessage}
                </div>
              )}

              <div className="mb-6 grid gap-3 sm:grid-cols-2">
                <InfoItem
                  icon={Building2}
                  label="Submitting Company"
                  value={
                    selectedProposal.business_name ||
                    "Company name unavailable"
                  }
                />
                <InfoItem
                  icon={Factory}
                  label="Industrial Challenge"
                  value={
                    selectedProposal.challenge_title ||
                    `Challenge #${selectedProposal.challenge_id}`
                  }
                />
                <InfoItem
                  icon={CalendarDays}
                  label="Submitted On"
                  value={formatDate(selectedProposal.created_at)}
                />
                <InfoItem
                  icon={Clock3}
                  label="Proposed Timeline"
                  value={
                    selectedProposal.proposed_timeline ||
                    "Not specified"
                  }
                />
                <InfoItem
                  icon={IndianRupee}
                  label="Proposed Budget"
                  value={
                    selectedProposal.proposed_budget ||
                    "Not specified"
                  }
                />
                <InfoItem
                  icon={FileText}
                  label="Submission ID"
                  value={`#${selectedProposal.id}`}
                />
              </div>

              <section className="mb-6">
                <h3 className="mb-2 text-sm font-bold text-slate-900">
                  Solution Description
                </h3>
                <p className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-600">
                  {selectedProposal.solution_description}
                </p>
              </section>

              {selectedProposal.additional_notes && (
                <section className="mb-6">
                  <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900">
                    <MessageSquare size={16} />
                    Additional Notes
                  </h3>
                  <p className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-600">
                    {selectedProposal.additional_notes}
                  </p>
                </section>
              )}

              <div className="mb-6">
                <span
                  className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                    selectedProposal.status
                  )}`}
                >
                  {STATUS_LABELS[selectedProposal.status] ||
                    selectedProposal.status}
                </span>
              </div>

              {["accepted", "rejected"].includes(
                selectedProposal.status
              ) ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <h3 className="mb-2 text-sm font-bold text-slate-800">
                    Final review decision
                  </h3>
                  <p className="text-sm text-slate-600">
                    {selectedProposal.association_feedback ||
                      "No feedback was recorded for this decision."}
                  </p>
                  <p className="mt-3 text-xs text-slate-500">
                    Reviewed on:{" "}
                    {formatDate(selectedProposal.reviewed_at)}
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={handleReview}
                  className="rounded-2xl border border-violet-200 bg-violet-50/40 p-5"
                >
                  <h3 className="mb-4 text-lg font-bold text-slate-900">
                    Review Submission
                  </h3>

                  {actionError && (
                    <div className="mb-4 flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                      <AlertCircle size={18} className="shrink-0" />
                      {actionError}
                    </div>
                  )}

                  <div className="mb-4">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Review Decision
                    </label>
                    <select
                      value={reviewStatus}
                      onChange={(event) =>
                        setReviewStatus(event.target.value)
                      }
                      className={inputClass}
                    >
                      <option value="under_review">Under Review</option>
                      <option value="accepted">Accept Submission</option>
                      <option value="rejected">Reject Submission</option>
                    </select>
                  </div>

                  <div className="mb-5">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Association Feedback
                    </label>
                    <textarea
                      value={feedback}
                      onChange={(event) =>
                        setFeedback(event.target.value)
                      }
                      rows={4}
                      className={inputClass}
                      placeholder="Enter your review comments or feedback for the company..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={reviewing}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {reviewing ? (
                      <>
                        <RefreshCw size={16} className="animate-spin" />
                        Saving Review...
                      </>
                    ) : (
                      <>
                        <Send size={16} />
                        Save Review Decision
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }) {
  const colors = {
    violet: "bg-violet-50 text-violet-600",
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {value}
          </p>
        </div>
        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}

function ProposalCard({ proposal, onOpen }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg">
      <div className="mb-4 flex items-start justify-between gap-3">
        <span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700">
          {proposal.challenge_title ||
            `Challenge #${proposal.challenge_id}`}
        </span>

        <span
          className={`rounded-full border px-3 py-1.5 text-xs font-bold ${getStatusStyle(
            proposal.status
          )}`}
        >
          {STATUS_LABELS[proposal.status] || proposal.status}
        </span>
      </div>

      <h3 className="text-lg font-bold leading-7 text-slate-900">
        {proposal.proposal_title}
      </h3>

      <div className="mt-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
        <Building2 size={16} className="text-violet-500" />
        {proposal.business_name || "Company name unavailable"}
      </div>

      <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">
        {proposal.solution_description}
      </p>

      <div className="my-5 space-y-3 border-t border-slate-100 pt-4">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <CalendarDays size={15} className="text-slate-400" />
          Submitted: {formatDate(proposal.created_at)}
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Clock3 size={15} className="text-slate-400" />
          Timeline: {proposal.proposed_timeline || "Not specified"}
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <IndianRupee size={15} className="text-slate-400" />
          Budget: {proposal.proposed_budget || "Not specified"}
        </div>
      </div>

      <button
        type="button"
        onClick={onOpen}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-violet-600"
      >
        <Eye size={16} />
        View and Review Submission
      </button>
    </div>
  );
}

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-slate-500">
        <Icon size={14} />
        {label}
      </div>
      <p className="break-words text-sm font-bold text-slate-800">
        {value}
      </p>
    </div>
  );
}