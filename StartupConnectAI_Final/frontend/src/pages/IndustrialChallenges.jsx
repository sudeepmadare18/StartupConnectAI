
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Factory,
  Plus,
  Search,
  RefreshCw,
  FileText,
  CalendarDays,
  MapPin,
  IndianRupee,
  Edit3,
  Send,
  XCircle,
  X,
  AlertCircle,
  CheckCircle2,
  Clock3,
  Layers3,
  BriefcaseBusiness,
  Target,
  Building2,
  ArrowLeft,
} from "lucide-react";

import {
  getMyChallenges,
  createChallenge,
  updateChallenge,
  publishChallenge,
  closeChallenge,
} from "../services/industrialChallengeService";

const EMPTY_FORM = {
  title: "",
  category: "",
  description: "",
  problem_statement: "",
  expected_solution: "",
  required_skills: "",
  industry_sector: "",
  location: "",
  budget: "",
  deadline: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100";

export default function IndustrialChallenges() {
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingChallenge, setEditingChallenge] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [processingId, setProcessingId] = useState(null);

  const loadChallenges = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyChallenges();
      setChallenges(Array.isArray(data) ? data : []);
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : "Unable to load industrial challenges. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadChallenges();
  }, [loadChallenges]);

  const statistics = useMemo(
    () => ({
      total: challenges.length,
      draft: challenges.filter((item) => item.status === "draft").length,
      published: challenges.filter(
        (item) => item.status === "published"
      ).length,
      closed: challenges.filter((item) => item.status === "closed").length,
    }),
    [challenges]
  );

  const filteredChallenges = useMemo(() => {
    return challenges.filter((challenge) => {
      const searchableText = [
        challenge.title,
        challenge.category,
        challenge.industry_sector,
        challenge.location,
        challenge.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(
        search.trim().toLowerCase()
      );

      const matchesStatus =
        statusFilter === "all" || challenge.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [challenges, search, statusFilter]);

  const openCreateForm = () => {
    setEditingChallenge(null);
    setForm({ ...EMPTY_FORM });
    setFormError("");
    setShowForm(true);
  };

  const openEditForm = (challenge) => {
    setEditingChallenge(challenge);

    setForm({
      title: challenge.title || "",
      category: challenge.category || "",
      description: challenge.description || "",
      problem_statement: challenge.problem_statement || "",
      expected_solution: challenge.expected_solution || "",
      required_skills: challenge.required_skills || "",
      industry_sector: challenge.industry_sector || "",
      location: challenge.location || "",
      budget: challenge.budget || "",
      deadline: challenge.deadline
        ? toDateTimeLocal(challenge.deadline)
        : "",
    });

    setFormError("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingChallenge(null);
    setForm({ ...EMPTY_FORM });
    setFormError("");
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (form.title.trim().length < 5) {
      setFormError("Challenge title must contain at least 5 characters.");
      return;
    }

    if (form.category.trim().length < 2) {
      setFormError("Please enter a valid challenge category.");
      return;
    }

    if (form.description.trim().length < 20) {
      setFormError("Description must contain at least 20 characters.");
      return;
    }

    if (form.problem_statement.trim().length < 20) {
      setFormError(
        "Problem statement must contain at least 20 characters."
      );
      return;
    }

    let deadlineValue = null;

    if (form.deadline) {
      const deadlineDate = new Date(form.deadline);

      if (Number.isNaN(deadlineDate.getTime())) {
        setFormError("Please enter a valid submission deadline.");
        return;
      }

      deadlineValue = deadlineDate.toISOString();
    }

    const payload = {
      title: form.title.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      problem_statement: form.problem_statement.trim(),
      expected_solution: form.expected_solution.trim() || null,
      required_skills: form.required_skills.trim() || null,
      industry_sector: form.industry_sector.trim() || null,
      location: form.location.trim() || null,
      budget: form.budget.trim() || null,
      deadline: deadlineValue,
    };

    try {
      setSaving(true);
      setFormError("");

      if (editingChallenge) {
        await updateChallenge(editingChallenge.id, payload);
      } else {
        await createChallenge(payload);
      }

      // Close the form directly after a successful API response.
      setShowForm(false);
      setEditingChallenge(null);
      setForm({ ...EMPTY_FORM });
      setFormError("");

      await loadChallenges();
    } catch (err) {
      const detail = err.response?.data?.detail;

      setFormError(
        typeof detail === "string"
          ? detail
          : "Unable to save this challenge. Please check the details and try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async (challenge) => {
    const confirmed = window.confirm(
      `Publish "${challenge.title}"? Business users will be able to discover it.`
    );

    if (!confirmed) return;

    try {
      setProcessingId(challenge.id);
      setActionError("");

      await publishChallenge(challenge.id);
      await loadChallenges();
    } catch (err) {
      const detail = err.response?.data?.detail;

      setActionError(
        typeof detail === "string"
          ? detail
          : "Unable to publish this challenge."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleClose = async (challenge) => {
    const confirmed = window.confirm(
      `Close "${challenge.title}"? Business users will no longer be able to submit solutions.`
    );

    if (!confirmed) return;

    try {
      setProcessingId(challenge.id);
      setActionError("");

      await closeChallenge(challenge.id);
      await loadChallenges();
    } catch (err) {
      const detail = err.response?.data?.detail;

      setActionError(
        typeof detail === "string"
          ? detail
          : "Unable to close this challenge."
      );
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-600 p-2.5 text-white">
              <Factory size={23} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900">
                Industrial Challenges
              </h1>
              <p className="text-xs text-slate-500">
                Startup Connect AI · Industrial Association Connect
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              window.location.href = "/dashboard";
            }}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft size={17} />
            <span className="hidden sm:inline">Dashboard</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-800 via-indigo-800 to-blue-800 p-7 text-white shadow-lg md:p-10">
          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

          <div className="relative z-10 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-2 text-xs font-bold tracking-wide">
              <Layers3 size={15} />
              INDUSTRIAL COLLABORATION MANAGEMENT
            </span>

            <h2 className="mt-5 text-3xl font-extrabold leading-tight md:text-4xl">
              Turn industry problems
              <br />
              into innovation opportunities.
            </h2>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-violet-100 md:text-base">
              Publish real industrial requirements, invite innovative
              solutions from startups and business organizations, and
              manage collaboration opportunities through one workspace.
            </p>

            <button
              onClick={openCreateForm}
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-violet-800 transition hover:bg-violet-50"
            >
              <Plus size={18} />
              Create Industrial Challenge
            </button>
          </div>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<Layers3 size={23} className="text-blue-600" />}
            value={statistics.total}
            label="Total Challenges"
          />

          <StatCard
            icon={<FileText size={23} className="text-amber-600" />}
            value={statistics.draft}
            label="Draft Challenges"
          />

          <StatCard
            icon={<CheckCircle2 size={23} className="text-emerald-600" />}
            value={statistics.published}
            label="Published Challenges"
          />

          <StatCard
            icon={<XCircle size={23} className="text-red-500" />}
            value={statistics.closed}
            label="Closed Challenges"
          />
        </section>

        <section className="mt-10">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-bold text-violet-600">
                ASSOCIATION WORKSPACE
              </p>

              <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                Manage Challenges
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Create, publish, update and manage your industrial requirements.
              </p>
            </div>

            <button
              onClick={loadChallenges}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search challenges, category, industry or location..."
                className={`${inputClass} pl-11`}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 outline-none focus:border-violet-500"
            >
              <option value="all">All Challenges</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="closed">Closed</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {actionError && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              {actionError}
            </div>
          )}

          {loading && (
            <div className="mt-8 flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white py-16 text-slate-500">
              <RefreshCw size={21} className="animate-spin" />
              Loading industrial challenges...
            </div>
          )}

          {!loading && error && (
            <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6">
              <div className="flex items-center gap-2 font-bold text-amber-800">
                <AlertCircle size={20} />
                Challenge data unavailable
              </div>

              <p className="mt-2 text-sm text-amber-700">{error}</p>

              <button
                onClick={loadChallenges}
                className="mt-4 rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"
              >
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && filteredChallenges.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
              <Factory size={42} className="mx-auto text-slate-400" />

              <h3 className="mt-4 text-lg font-bold text-slate-800">
                {challenges.length === 0
                  ? "No industrial challenges yet"
                  : "No matching challenges"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                {challenges.length === 0
                  ? "Create your first industrial challenge and publish real industry requirements for businesses to discover."
                  : "Try another search term or change the status filter."}
              </p>

              {challenges.length === 0 && (
                <button
                  onClick={openCreateForm}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-700"
                >
                  <Plus size={17} />
                  Create First Challenge
                </button>
              )}
            </div>
          )}

          {!loading && !error && filteredChallenges.length > 0 && (
            <div className="mt-6 grid gap-5 lg:grid-cols-2">
              {filteredChallenges.map((challenge) => (
                <ChallengeCard
                  key={challenge.id}
                  challenge={challenge}
                  processing={processingId === challenge.id}
                  onEdit={() => openEditForm(challenge)}
                  onPublish={() => handlePublish(challenge)}
                  onClose={() => handleClose(challenge)}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4">
          <div className="my-auto max-h-[95vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-violet-600">
                  Industrial Challenge Management
                </p>

                <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                  {editingChallenge ? "Edit Challenge" : "Create Challenge"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Provide clear industrial requirements for potential solution providers.
                </p>
              </div>

              <button
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              {formError && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  {formError}
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="Challenge Title *">
                  <input
                    name="title"
                    value={form.title}
                    onChange={handleInputChange}
                    required
                    minLength={5}
                    maxLength={200}
                    placeholder="Enter challenge title"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Category *">
                  <input
                    name="category"
                    value={form.category}
                    onChange={handleInputChange}
                    required
                    minLength={2}
                    maxLength={100}
                    placeholder="e.g. Manufacturing, Technology"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Industry Sector">
                  <input
                    name="industry_sector"
                    value={form.industry_sector}
                    onChange={handleInputChange}
                    placeholder="e.g. Automotive, Agriculture"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Location">
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleInputChange}
                    placeholder="City, State"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Budget">
                  <input
                    name="budget"
                    value={form.budget}
                    onChange={handleInputChange}
                    placeholder="e.g. ₹5,00,000"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Submission Deadline">
                  <input
                    type="datetime-local"
                    name="deadline"
                    value={form.deadline}
                    onChange={handleInputChange}
                    className={inputClass}
                  />
                </FormField>
              </div>

              <FormField label="Challenge Description *">
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleInputChange}
                  required
                  minLength={20}
                  rows={3}
                  placeholder="Describe the industrial requirement and its background..."
                  className={inputClass}
                />
              </FormField>

              <FormField label="Problem Statement *">
                <textarea
                  name="problem_statement"
                  value={form.problem_statement}
                  onChange={handleInputChange}
                  required
                  minLength={20}
                  rows={3}
                  placeholder="Clearly explain the specific problem that needs to be solved..."
                  className={inputClass}
                />
              </FormField>

              <FormField label="Expected Solution">
                <textarea
                  name="expected_solution"
                  value={form.expected_solution}
                  onChange={handleInputChange}
                  rows={2}
                  placeholder="Describe the expected solution or outcome..."
                  className={inputClass}
                />
              </FormField>

              <FormField label="Required Skills / Technologies">
                <textarea
                  name="required_skills"
                  value={form.required_skills}
                  onChange={handleInputChange}
                  rows={2}
                  placeholder="e.g. AI, IoT, Machine Learning, Automation..."
                  className={inputClass}
                />
              </FormField>

              <div className="rounded-xl border border-violet-100 bg-violet-50 p-4">
                <p className="flex items-center gap-2 text-sm font-bold text-violet-800">
                  <FileText size={17} />
                  Challenge publishing process
                </p>

                <p className="mt-2 text-xs leading-6 text-violet-700">
                  Saving creates a draft. You can review and edit it before
                  publishing. Published challenges become discoverable to
                  eligible startups and businesses.
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-bold text-white hover:bg-violet-700 disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <RefreshCw size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={17} />
                      {editingChallenge ? "Save Changes" : "Create Draft"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function ChallengeCard({
  challenge,
  processing,
  onEdit,
  onPublish,
  onClose,
}) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="border-b border-slate-100 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
              <Target size={25} />
            </div>

            <div className="min-w-0">
              <h3 className="break-words text-lg font-bold text-slate-900">
                {challenge.title}
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                {challenge.category}
              </p>

              <p className="mt-2 text-xs font-semibold text-slate-400">
                Challenge #{challenge.id}
              </p>
            </div>
          </div>

          <StatusBadge status={challenge.status} />
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {challenge.industry_sector && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
              <BriefcaseBusiness size={13} />
              {challenge.industry_sector}
            </span>
          )}

          {challenge.location && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
              <MapPin size={13} />
              {challenge.location}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
            Challenge Description
          </p>

          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
            {challenge.description}
          </p>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
            Problem Statement
          </p>

          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
            {challenge.problem_statement}
          </p>
        </div>

        {challenge.expected_solution && (
          <InfoBlock
            label="Expected Solution"
            value={challenge.expected_solution}
          />
        )}

        {challenge.required_skills && (
          <InfoBlock
            label="Required Skills"
            value={challenge.required_skills}
          />
        )}

        <div className="grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
          <InfoItem
            icon={<IndianRupee size={16} />}
            label="Budget"
            value={challenge.budget || "Not specified"}
          />

          <InfoItem
            icon={<CalendarDays size={16} />}
            label="Deadline"
            value={formatDate(challenge.deadline)}
          />

          <InfoItem
            icon={<Building2 size={16} />}
            label="Created"
            value={formatDate(challenge.created_at)}
          />
        </div>

        <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {challenge.status !== "closed" &&
            challenge.status !== "completed" && (
              <button
                onClick={onEdit}
                disabled={processing}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                <Edit3 size={16} />
                Edit
              </button>
            )}

          {challenge.status === "draft" && (
            <button
              onClick={onPublish}
              disabled={processing}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {processing ? (
                <RefreshCw size={16} className="animate-spin" />
              ) : (
                <Send size={16} />
              )}
              Publish
            </button>
          )}

          {challenge.status === "published" && (
            <button
              onClick={onClose}
              disabled={processing}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-bold text-red-600 hover:bg-red-100 disabled:opacity-50"
            >
              {processing ? (
                <RefreshCw size={16} className="animate-spin" />
              ) : (
                <XCircle size={16} />
              )}
              Close Challenge
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function StatCard({ icon, value, label }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:shadow-md">
      {icon}
      <p className="mt-3 text-2xl font-extrabold text-slate-900">{value}</p>
      <p className="mt-1 text-sm text-slate-500">{label}</p>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold text-slate-700">
        {label}
      </label>
      {children}
    </div>
  );
}

function InfoBlock({ label, value }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <p className="text-xs font-bold text-slate-400">{label}</p>
      <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-600">
        {value}
      </p>
    </div>
  );
}

function InfoItem({ icon, label, value }) {
  return (
    <div className="flex min-w-0 items-start gap-2">
      <span className="mt-0.5 shrink-0 text-slate-400">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs text-slate-400">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-700">
          {value}
        </p>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    draft: "bg-amber-50 text-amber-700",
    published: "bg-emerald-50 text-emerald-700",
    closed: "bg-red-50 text-red-700",
    completed: "bg-blue-50 text-blue-700",
  };

  const icons = {
    draft: <Clock3 size={13} />,
    published: <CheckCircle2 size={13} />,
    closed: <XCircle size={13} />,
    completed: <CheckCircle2 size={13} />,
  };

  return (
    <span
      className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
        styles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {icons[status] || <AlertCircle size={13} />}
      {status
        ? status.replaceAll("_", " ").replace(/\b\w/g, (letter) =>
            letter.toUpperCase()
          )
        : "Unknown"}
    </span>
  );
}

function formatDate(value) {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function toDateTimeLocal(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 16);
}
