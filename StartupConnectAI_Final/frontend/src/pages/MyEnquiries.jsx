
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  RefreshCw,
  MessageSquare,
  Clock,
  CheckCircle,
  AlertCircle,
  Inbox,
} from "lucide-react";
import api from "../services/api";
import EnquiryConversation from "../components/EnquiryConversation.jsx";

const STATUS_CONFIG = {
  pending: {
    label: "Pending",
    className: "bg-amber-100 text-amber-700",
  },
  reviewed: {
    label: "Reviewed",
    className: "bg-blue-100 text-blue-700",
  },
  responded: {
    label: "Responded",
    className: "bg-green-100 text-green-700",
  },
  closed: {
    label: "Closed",
    className: "bg-gray-100 text-gray-700",
  },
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

function getStatus(status) {
  const normalized = String(status || "pending").toLowerCase();

  return (
    STATUS_CONFIG[normalized] || {
      label: normalized.replaceAll("_", " "),
      className: "bg-slate-100 text-slate-700",
    }
  );
}

function StatCard({ title, value, icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    indigo: "bg-indigo-50 text-indigo-600",
    green: "bg-green-50 text-green-600",
    gray: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className={`rounded-xl p-3 ${colors[color]}`}>
          {icon}
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

export default function MyEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openConversationId, setOpenConversationId] = useState(null);

  const fetchEnquiries = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/customer-enquiries/my");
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
          "Unable to load your enquiries. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  const counts = useMemo(() => {
    const result = {
      pending: 0,
      reviewed: 0,
      responded: 0,
      closed: 0,
    };

    enquiries.forEach((item) => {
      const status = String(item.status || "pending").toLowerCase();

      if (Object.prototype.hasOwnProperty.call(result, status)) {
        result[status] += 1;
      }
    });

    return result;
  }, [enquiries]);

  const toggleConversation = (id) => {
    setOpenConversationId((current) => (current === id ? null : id));
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
              Marketplace Workspace
            </p>

            <h1 className="text-3xl font-bold text-slate-900">
              My Enquiries
            </h1>

            <p className="mt-2 text-slate-500">
              View and track enquiries your account has sent to marketplace
              providers.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={fetchEnquiries}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-100 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>

            <Link
              to="/market-connect"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <ArrowLeft size={16} />
              Marketplace
            </Link>
          </div>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            title="Total enquiries"
            value={enquiries.length}
            icon={<MessageSquare size={21} />}
            color="blue"
          />

          <StatCard
            title="Pending"
            value={counts.pending}
            icon={<Clock size={21} />}
            color="amber"
          />

          <StatCard
            title="Reviewed"
            value={counts.reviewed}
            icon={<CheckCircle size={21} />}
            color="indigo"
          />

          <StatCard
            title="Responded"
            value={counts.responded}
            icon={<MessageSquare size={21} />}
            color="green"
          />

          <StatCard
            title="Closed"
            value={counts.closed}
            icon={<CheckCircle size={21} />}
            color="gray"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-xl font-bold text-slate-900">
            Submitted enquiries
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Track the current status of your business enquiries.
          </p>

          {loading ? (
            <div className="py-16 text-center">
              <RefreshCw
                className="mx-auto mb-3 animate-spin text-blue-600"
                size={30}
              />
              <p className="text-sm text-slate-500">
                Loading your enquiries...
              </p>
            </div>
          ) : error ? (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5 text-center">
              <AlertCircle
                className="mx-auto mb-2 text-red-500"
                size={28}
              />
              <p className="font-medium text-red-700">{error}</p>

              <button
                type="button"
                onClick={fetchEnquiries}
                className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Try again
              </button>
            </div>
          ) : enquiries.length === 0 ? (
            <div className="py-16 text-center">
              <Inbox
                className="mx-auto mb-4 text-slate-300"
                size={48}
              />

              <h3 className="text-lg font-semibold text-slate-800">
                No enquiries yet
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Explore the marketplace and contact providers to get started.
              </p>

              <Link
                to="/market-connect"
                className="mt-5 inline-block rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Explore Marketplace
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {enquiries.map((item) => {
                const status = getStatus(item.status);
                const isConversationOpen = openConversationId === item.id;

                return (
                  <article
                    key={item.id}
                    className="rounded-xl border border-slate-200 p-5 transition hover:border-blue-200 hover:shadow-sm"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="min-w-0">
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-blue-600">
                          Sent enquiry
                        </p>

                        <h3 className="break-words text-lg font-bold text-slate-900">
                          {item.subject || "Untitled enquiry"}
                        </h3>

                        <p className="mt-2 break-all text-xs text-slate-400">
                          Enquiry ID: {item.id}
                        </p>
                      </div>

                      <span
                        className={`w-fit shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <div className="mt-5 rounded-xl bg-slate-50 p-4">
                      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                        Your original message
                      </p>

                      <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">
                        {item.message || "No message available."}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleConversation(item.id)}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      <MessageSquare size={16} />
                      {isConversationOpen
                        ? "Hide conversation"
                        : "Open conversation"}
                    </button>

                    {isConversationOpen && (
                      <EnquiryConversation enquiryId={item.id} />
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                      <Clock size={14} />
                      Submitted: {formatDate(item.created_at)}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
