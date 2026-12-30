
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Factory,
  CalendarDays,
  MapPin,
  IndianRupee,
  BriefcaseBusiness,
  FileText,
  Target,
  X,
  Send,
  CheckCircle2,
  AlertCircle,
  Layers3,
  Building2,
  ArrowRight,
} from "lucide-react";

import {
  discoverChallenges,
  submitChallengeSolution,
  getMyChallengeSubmissions,
} from "../services/industrialChallengeService";

const EMPTY_PROPOSAL = {
  proposal_title: "",
  solution_description: "",
  proposed_timeline: "",
  proposed_budget: "",
  additional_notes: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100";

const getErrorMessage = (error, fallback) => {
  const detail = error.response?.data?.detail;

  if (typeof detail === "string") return detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).join(", ");
  }

  return fallback;
};

const formatDate = (value) => {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const isDeadlineExpired = (deadline) => {
  if (!deadline) return false;

  const date = new Date(deadline);

  return !Number.isNaN(date.getTime()) && date.getTime() < Date.now();
};

const getStatusDetails = (status) => {
  const normalized = String(status || "submitted").toLowerCase();

  const statuses = {
    submitted: {
      label: "Submitted",
      className: "bg-blue-50 text-blue-700 border-blue-200",
      description: "Your solution submission has been received and is awaiting review.",
    },
    under_review: {
      label: "Under Review",
      className: "bg-amber-50 text-amber-700 border-amber-200",
      description: "The industrial association is currently reviewing your solution.",
    },
    accepted: {
      label: "Accepted",
      className: "bg-emerald-50 text-emerald-700 border-emerald-200",
      description: "Your solution has been accepted by the industrial association.",
    },
    rejected: {
      label: "Rejected",
      className: "bg-red-50 text-red-700 border-red-200",
      description: "The industrial association has declined your solution submission.",
    },
  };

  return statuses[normalized] || {
    label: normalized.replaceAll("_", " "),
    className: "bg-slate-100 text-slate-700 border-slate-200",
    description: "Your submission status has been updated.",
  };
};

export default function DiscoverIndustrialChallenges() {
  const [challenges, setChallenges] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [industrySector, setIndustrySector] = useState("");

  const [selectedChallenge, setSelectedChallenge] = useState(null);
  const [showProposalForm, setShowProposalForm] = useState(false);

  const [proposal, setProposal] = useState(EMPTY_PROPOSAL);
  const [proposalError, setProposalError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        skip: 0,
        limit: 100,
      };

      if (search.trim()) params.search = search.trim();
      if (category) params.category = category;
      if (industrySector) params.industry_sector = industrySector;

      const [challengeResult, submissionResult] = await Promise.allSettled([
        discoverChallenges(params),
        getMyChallengeSubmissions(),
      ]);

      if (challengeResult.status === "fulfilled") {
        setChallenges(
          Array.isArray(challengeResult.value)
            ? challengeResult.value
            : []
        );
      } else {
        throw challengeResult.reason;
      }

      if (submissionResult.status === "fulfilled") {
        setSubmissions(
          Array.isArray(submissionResult.value)
            ? submissionResult.value
            : []
        );
      } else {
        setSubmissions([]);
      }
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to load industrial challenges. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  }, [search, category, industrySector]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 300);

    return () => clearTimeout(timer);
  }, [loadData]);

  const categories = useMemo(
    () =>
      [...new Set(challenges.map((item) => item.category).filter(Boolean))],
    [challenges]
  );

  const sectors = useMemo(
    () =>
      [
        ...new Set(
          challenges.map((item) => item.industry_sector).filter(Boolean)
        ),
      ],
    [challenges]
  );

  const submissionByChallenge = useMemo(() => {
    const result = new Map();

    submissions.forEach((submission) => {
      result.set(Number(submission.challenge_id), submission);
    });

    return result;
  }, [submissions]);

  const submittedChallengeIds = useMemo(
    () => new Set(submissionByChallenge.keys()),
    [submissionByChallenge]
  );

  const statistics = useMemo(
    () => ({
      total: challenges.length,
      available: challenges.filter(
        (item) =>
          item.status === "published" &&
          !isDeadlineExpired(item.deadline)
      ).length,
      applied: submissions.length,
    }),
    [challenges, submissions]
  );

  const openChallenge = (challenge) => {
    setSelectedChallenge(challenge);
    setShowProposalForm(false);
    setProposal(EMPTY_PROPOSAL);
    setProposalError("");
    setSuccessMessage("");
  };

  const closeDetails = () => {
    if (submitting) return;

    setSelectedChallenge(null);
    setShowProposalForm(false);
    setProposalError("");
    setSuccessMessage("");
  };

  const updateProposal = (field, value) => {
    setProposal((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleProposalSubmit = async (event) => {
    event.preventDefault();

    if (!selectedChallenge) return;

    if (submittedChallengeIds.has(Number(selectedChallenge.id))) {
      setProposalError(
        "You have already submitted a solution for this challenge."
      );
      return;
    }

    if (isDeadlineExpired(selectedChallenge.deadline)) {
      setProposalError(
        "The submission deadline for this challenge has passed."
      );
      return;
    }

    if (
      proposal.proposal_title.trim().length < 5 ||
      proposal.solution_description.trim().length < 20
    ) {
      setProposalError(
        "Enter a submission title of at least 5 characters and a solution description of at least 20 characters."
      );
      return;
    }

    try {
      setSubmitting(true);
      setProposalError("");

      await submitChallengeSolution({
        challenge_id: selectedChallenge.id,
        proposal_title: proposal.proposal_title.trim(),
        solution_description: proposal.solution_description.trim(),
        proposed_timeline: proposal.proposed_timeline.trim() || null,
        proposed_budget: proposal.proposed_budget.trim() || null,
        additional_notes: proposal.additional_notes.trim() || null,
      });

      setSuccessMessage(
        "Your solution submission has been sent successfully."
      );

      setProposal(EMPTY_PROPOSAL);
      setShowProposalForm(false);

      await loadData();
    } catch (err) {
      setProposalError(
        getErrorMessage(
          err,
          "Unable to submit your proposal. Please try again."
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const selectedSubmission = selectedChallenge
    ? submissionByChallenge.get(Number(selectedChallenge.id))
    : null;

  const selectedStatus = selectedSubmission
    ? getStatusDetails(selectedSubmission.status)
    : null;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-violet-600">
              <Factory size={18} />
              INDUSTRIAL ASSOCIATION CONNECT
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Discover Industrial Challenges
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Explore real industry requirements, understand business
              problems and submit your proposed solutions to industrial
              associations.
            </p>
          </div>

          <button
            type="button"
            onClick={loadData}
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

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Challenges Found"
            value={statistics.total}
            icon={Layers3}
            color="violet"
          />

          <StatCard
            label="Currently Available"
            value={statistics.available}
            icon={Target}
            color="emerald"
          />

          <StatCard
            label="My Proposals"
            value={statistics.applied}
            icon={FileText}
            color="blue"
          />
        </div>

        {/* Search and filters */}
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="relative lg:col-span-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search challenges..."
                className={`${inputClass} pl-11`}
              />
            </div>

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className={inputClass}
            >
              <option value="">All Categories</option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={industrySector}
              onChange={(event) => setIndustrySector(event.target.value)}
              className={inputClass}
            >
              <option value="">All Industry Sectors</option>

              {sectors.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Search and filters are applied to published challenges.
            </p>

            {(search || category || industrySector) && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("");
                  setIndustrySector("");
                }}
                className="text-sm font-semibold text-violet-600 hover:text-violet-800"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Challenge list */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : challenges.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <Factory
              size={38}
              className="mx-auto mb-4 text-slate-300"
            />

            <h2 className="text-lg font-bold text-slate-800">
              No industrial challenges found
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              There are currently no matching published challenges.
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {challenges.map((challenge) => (
              <ChallengeCard
                key={challenge.id}
                challenge={challenge}
                submission={submissionByChallenge.get(Number(challenge.id))}
                onOpen={() => openChallenge(challenge)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Challenge details modal */}
      {selectedChallenge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6">
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 p-5 sm:p-6">
              <div className="pr-4">
                <span className="mb-2 inline-flex rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700">
                  {selectedChallenge.category}
                </span>

                <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                  {selectedChallenge.title}
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Challenge #{selectedChallenge.id}
                </p>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                disabled={submitting}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100"
                aria-label="Close details"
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

              <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <InfoItem
                  icon={Building2}
                  label="Industry Sector"
                  value={selectedChallenge.industry_sector || "Not specified"}
                />

                <InfoItem
                  icon={MapPin}
                  label="Location"
                  value={selectedChallenge.location || "Not specified"}
                />

                <InfoItem
                  icon={IndianRupee}
                  label="Budget"
                  value={selectedChallenge.budget || "Not specified"}
                />

                <InfoItem
                  icon={CalendarDays}
                  label="Deadline"
                  value={formatDate(selectedChallenge.deadline)}
                />
              </div>

              <DetailSection
                title="Challenge Description"
                content={selectedChallenge.description}
              />

              <DetailSection
                title="Problem Statement"
                content={selectedChallenge.problem_statement}
              />

              <DetailSection
                title="Expected Solution"
                content={
                  selectedChallenge.expected_solution ||
                  "The association has not specified an expected solution."
                }
              />

              <DetailSection
                title="Required Skills and Technologies"
                content={
                  selectedChallenge.required_skills || "Not specified"
                }
              />

              {/* Existing proposal status */}
              {selectedSubmission && selectedStatus && (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-base font-bold text-slate-900">
                      Your Submission Status
                    </h3>

                    <span
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${selectedStatus.className}`}
                    >
                      <CheckCircle2 size={14} />
                      {selectedStatus.label}
                    </span>
                  </div>

                  <p className="text-sm leading-6 text-slate-600">
                    {selectedStatus.description}
                  </p>

                  <div className="mt-4 space-y-2 border-t border-slate-200 pt-4">
                    <p className="text-sm text-slate-600">
                      <span className="font-semibold text-slate-800">
                        Proposal:
                      </span>{" "}
                      {selectedSubmission.proposal_title}
                    </p>

                    <p className="text-sm text-slate-600">
                      <span className="font-semibold text-slate-800">
                        Submitted:
                      </span>{" "}
                      {formatDate(selectedSubmission.created_at)}
                    </p>

                    {selectedSubmission.reviewed_at && (
                      <p className="text-sm text-slate-600">
                        <span className="font-semibold text-slate-800">
                          Reviewed:
                        </span>{" "}
                        {formatDate(selectedSubmission.reviewed_at)}
                      </p>
                    )}
                  </div>

                  {selectedSubmission.association_feedback && (
                    <div className="mt-4 rounded-xl border border-violet-200 bg-white p-4">
                      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-violet-700">
                        Association Feedback
                      </p>

                      <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                        {selectedSubmission.association_feedback}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {!showProposalForm && (
                <div className="mt-6">
                  {selectedSubmission ? (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
                      <CheckCircle2
                        size={18}
                        className="mr-2 inline"
                      />
                      You have already submitted a solution for this challenge.
                    </div>
                  ) : isDeadlineExpired(selectedChallenge.deadline) ? (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-800">
                      The submission deadline has passed.
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setShowProposalForm(true);
                        setProposalError("");
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-violet-700"
                    >
                      <Send size={17} />
                      Submit Solution
                      <ArrowRight size={17} />
                    </button>
                  )}
                </div>
              )}

              {/* Proposal form */}
              {showProposalForm && (
                <form
                  onSubmit={handleProposalSubmit}
                  className="mt-7 rounded-2xl border border-violet-200 bg-violet-50/40 p-5"
                >
                  <div className="mb-5">
                    <h3 className="text-lg font-bold text-slate-900">
                      Submit Your Solution
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Explain how your organization plans to solve this
                      industrial problem.
                    </p>
                  </div>

                  {proposalError && (
                    <div className="mb-4 flex gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                      <AlertCircle
                        size={18}
                        className="shrink-0"
                      />
                      {proposalError}
                    </div>
                  )}

                  <div className="space-y-4">
                    <FormField label="Submission Title" required>
                      <input
                        value={proposal.proposal_title}
                        onChange={(event) =>
                          updateProposal(
                            "proposal_title",
                            event.target.value
                          )
                        }
                        className={inputClass}
                        placeholder="Enter your proposed solution title"
                        minLength={5}
                        maxLength={200}
                        required
                      />
                    </FormField>

                    <FormField
                      label="Solution Description"
                      required
                      hint="Minimum 20 characters."
                    >
                      <textarea
                        value={proposal.solution_description}
                        onChange={(event) =>
                          updateProposal(
                            "solution_description",
                            event.target.value
                          )
                        }
                        className={inputClass}
                        rows={5}
                        minLength={20}
                        placeholder="Describe your solution, approach and implementation..."
                        required
                      />
                    </FormField>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FormField label="Proposed Timeline">
                        <input
                          value={proposal.proposed_timeline}
                          onChange={(event) =>
                            updateProposal(
                              "proposed_timeline",
                              event.target.value
                            )
                          }
                          className={inputClass}
                          placeholder="Example: 3 months"
                          maxLength={100}
                        />
                      </FormField>

                      <FormField label="Proposed Budget">
                        <input
                          value={proposal.proposed_budget}
                          onChange={(event) =>
                            updateProposal(
                              "proposed_budget",
                              event.target.value
                            )
                          }
                          className={inputClass}
                          placeholder="Example: ₹2,50,000"
                          maxLength={100}
                        />
                      </FormField>
                    </div>

                    <FormField label="Additional Notes">
                      <textarea
                        value={proposal.additional_notes}
                        onChange={(event) =>
                          updateProposal(
                            "additional_notes",
                            event.target.value
                          )
                        }
                        className={inputClass}
                        rows={3}
                        placeholder="Any additional information..."
                      />
                    </FormField>
                  </div>

                  <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => {
                        setShowProposalForm(false);
                        setProposalError("");
                      }}
                      className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      Back to Details
                    </button>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <RefreshCw size={16} className="animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <Send size={16} />
                          Submit Solution
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color }) {
  const colors = {
    violet: "bg-violet-50 text-violet-600",
    emerald: "bg-emerald-50 text-emerald-600",
    blue: "bg-blue-50 text-blue-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
        </div>

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}

function ChallengeCard({ challenge, submission, onOpen }) {
  const expired = isDeadlineExpired(challenge.deadline);
  const status = submission
    ? getStatusDetails(submission.status)
    : null;

  return (
    <div className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg">
      <div className="mb-4 flex items-start justify-between gap-3">
        <span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700">
          {challenge.category}
        </span>

        {submission ? (
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold ${status.className}`}
          >
            <CheckCircle2 size={13} />
            {status.label}
          </span>
        ) : expired ? (
          <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
            Deadline Passed
          </span>
        ) : (
          <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
            Open
          </span>
        )}
      </div>

      <h3 className="text-lg font-bold leading-7 text-slate-900">
        {challenge.title}
      </h3>

      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-slate-500">
        {challenge.description}
      </p>

      <div className="my-5 space-y-3 border-t border-slate-100 pt-4">
        <Metadata icon={BriefcaseBusiness}>
          {challenge.industry_sector || "Industry not specified"}
        </Metadata>

        <Metadata icon={MapPin}>
          {challenge.location || "Location not specified"}
        </Metadata>

        <Metadata icon={IndianRupee}>
          {challenge.budget || "Budget not specified"}
        </Metadata>

        <Metadata icon={CalendarDays}>
          Deadline: {formatDate(challenge.deadline)}
        </Metadata>
      </div>

      <button
        type="button"
        onClick={onOpen}
        className="mt-auto flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition group-hover:bg-violet-600"
      >
        View Challenge Details
        <ArrowRight size={16} />
      </button>
    </div>
  );
}

function Metadata({ icon: Icon, children }) {
  return (
    <div className="flex items-center gap-2 text-sm text-slate-500">
      <Icon size={15} className="shrink-0 text-slate-400" />
      <span className="truncate">{children}</span>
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

      <p className="text-sm font-bold text-slate-800">{value}</p>
    </div>
  );
}

function DetailSection({ title, content }) {
  return (
    <section className="mb-5">
      <h3 className="mb-2 text-sm font-bold text-slate-900">
        {title}
      </h3>

      <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
        {content || "Not specified"}
      </p>
    </section>
  );
}

function FormField({ label, required, hint, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      {children}

      {hint && (
        <p className="mt-1 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}
