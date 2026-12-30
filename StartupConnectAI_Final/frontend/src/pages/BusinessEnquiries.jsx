
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Inbox,
  RefreshCw,
  MessageSquare,
  Clock3,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import api from "../services/api";
import EnquiryConversation from "../components/EnquiryConversation.jsx";

const STATUSES = ["pending", "reviewed", "responded", "closed"];

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-700",
  reviewed: "bg-blue-100 text-blue-700",
  responded: "bg-green-100 text-green-700",
  closed: "bg-slate-200 text-slate-700",
};

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function normalizeStatus(status) {
  return String(status || "pending").toLowerCase();
}

function StatusBadge({ status }) {
  const normalized = normalizeStatus(status);

  return (
    <span
      className={`inline-flex w-fit rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
        STATUS_STYLES[normalized] || "bg-slate-100 text-slate-600"
      }`}
    >
      {normalized.replaceAll("_", " ")}
    </span>
  );
}

function SummaryCard({ label, value, icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    indigo: "bg-indigo-50 text-indigo-600",
    green: "bg-green-50 text-green-600",
    gray: "bg-slate-100 text-slate-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <div className={`rounded-xl p-3 ${colors[color]}`}>{icon}</div>
      </div>

      <p className="mt-4 text-3xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

export default function BusinessEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [openConversationId, setOpenConversationId] = useState(null);

  const loadEnquiries = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/customer-enquiries/received");
      const data = response.data;

      const items = Array.isArray(data)
        ? data
        : Array.isArray(data?.items)
          ? data.items
          : [];

      setEnquiries(items);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load business enquiries. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  const counts = useMemo(() => {
    const result = {
      pending: 0,
      reviewed: 0,
      responded: 0,
      closed: 0,
    };

    enquiries.forEach((item) => {
      const status = normalizeStatus(item.status);

      if (Object.prototype.hasOwnProperty.call(result, status)) {
        result[status] += 1;
      }
    });

    return result;
  }, [enquiries]);

  const filteredEnquiries = useMemo(() => {
    if (selectedStatus === "all") {
      return enquiries;
    }

    return enquiries.filter(
      (item) => normalizeStatus(item.status) === selectedStatus
    );
  }, [enquiries, selectedStatus]);

  const updateStatus = async (id, status) => {
    const current = enquiries.find((item) => item.id === id);

    if (!current || normalizeStatus(current.status) === status) {
      return;
    }

    try {
      setUpdatingId(id);
      setError("");

      const response = await api.put(
        `/customer-enquiries/${id}/status`,
        { status }
      );

      setEnquiries((previous) =>
        previous.map((item) => (item.id === id ? response.data : item))
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to update the enquiry status. Please try again."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const toggleConversation = (id) => {
    setOpenConversationId((current) => (current === id ? null : id));
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
              Business Management
            </p>

            <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
              Customer Enquiries
            </h1>

            <p className="mt-2 text-slate-600">
              Review customer enquiries, manage their status, and communicate
              with interested customers.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={loadEnquiries}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <ArrowLeft size={17} />
              Dashboard
            </Link>
          </div>
        </header>

        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle className="mt-0.5 shrink-0" size={18} />
            <p>{error}</p>
          </div>
        )}

        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <SummaryCard
            label="Total enquiries"
            value={enquiries.length}
            icon={<Inbox size={21} />}
            color="blue"
          />

          <SummaryCard
            label="Pending"
            value={counts.pending}
            icon={<Clock3 size={21} />}
            color="amber"
          />

          <SummaryCard
            label="Reviewed"
            value={counts.reviewed}
            icon={<CheckCircle size={21} />}
            color="indigo"
          />

          <SummaryCard
            label="Responded"
            value={counts.responded}
            icon={<MessageSquare size={21} />}
            color="green"
          />

          <SummaryCard
            label="Closed"
            value={counts.closed}
            icon={<CheckCircle size={21} />}
            color="gray"
          />
        </section>

        <section className="mb-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              Enquiry inbox
            </h2>

            <p className="text-sm text-slate-500">
              Showing {filteredEnquiries.length} of {enquiries.length}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {["all", ...STATUSES].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setSelectedStatus(status)}
                aria-pressed={selectedStatus === status}
                className={`rounded-full px-4 py-2 text-sm font-semibold capitalize transition ${
                  selectedStatus === status
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-blue-300"
                }`}
              >
                {status === "all" ? "All enquiries" : status}
              </button>
            ))}
          </div>
        </section>

        {loading ? (
          <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white py-16 text-slate-500">
            <RefreshCw className="animate-spin" size={20} />
            Loading enquiries...
          </div>
        ) : filteredEnquiries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <Inbox className="mx-auto text-slate-400" size={42} />

            <h2 className="mt-4 text-xl font-bold text-slate-800">
              {enquiries.length === 0
                ? "No customer enquiries yet"
                : "No enquiries in this status"}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              {enquiries.length === 0
                ? "New customer enquiries for your business listings will appear here."
                : "Choose another status filter to view other enquiries."}
            </p>

            {selectedStatus !== "all" && (
              <button
                type="button"
                onClick={() => setSelectedStatus("all")}
                className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                View all enquiries
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            {filteredEnquiries.map((item) => {
              const currentStatus = normalizeStatus(item.status);
              const isUpdating = updatingId === item.id;
              const isConversationOpen = openConversationId === item.id;

              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                        Customer enquiry
                      </span>

                      <h3 className="mt-2 break-words text-lg font-bold text-slate-900">
                        {item.subject || "Untitled enquiry"}
                      </h3>

                      <p className="mt-2 break-all text-xs text-slate-400">
                        Enquiry ID: {item.id}
                      </p>
                    </div>

                    <StatusBadge status={currentStatus} />
                  </div>

                  <div className="mt-5 rounded-xl bg-slate-50 p-4">
                    <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <MessageSquare size={16} />
                      Customer message
                    </div>

                    <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
                      {item.message || "No message available."}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleConversation(item.id)}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    <MessageSquare size={16} />
                    {isConversationOpen
                      ? "Hide conversation"
                      : "Open conversation"}
                  </button>

                  {isConversationOpen && (
                    <EnquiryConversation enquiryId={item.id} />
                  )}

                  <div className="mt-5 flex flex-col justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
                    <div className="text-xs text-slate-500">
                      <Clock3 className="mr-1 inline" size={14} />
                      Submitted: {formatDate(item.created_at)}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <label
                        htmlFor={`status-${item.id}`}
                        className="text-sm font-semibold text-slate-600"
                      >
                        Update status:
                      </label>

                      <select
                        id={`status-${item.id}`}
                        value={STATUSES.includes(currentStatus)
                          ? currentStatus
                          : "pending"}
                        disabled={isUpdating}
                        onChange={(event) =>
                          updateStatus(item.id, event.target.value)
                        }
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 outline-none focus:border-blue-500 disabled:opacity-60"
                      >
                        {STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </option>
                        ))}
                      </select>

                      {isUpdating && (
                        <RefreshCw
                          size={15}
                          className="animate-spin text-blue-600"
                        />
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
