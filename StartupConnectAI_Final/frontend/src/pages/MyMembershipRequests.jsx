
import { useCallback, useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Clock3,
  RefreshCw,
  XCircle,
  AlertCircle,
} from "lucide-react";

import {
  getMyMembershipRequests,
  respondToMembershipRequest,
} from "../services/memberCompanyService";

function MyMembershipRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyMembershipRequests();
      setRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load membership requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleResponse = async (requestId, response) => {
    const action = response === "accepted" ? "accept" : "decline";

    if (!window.confirm(`Are you sure you want to ${action} this membership request?`)) {
      return;
    }

    try {
      setProcessingId(requestId);
      setError("");
      setSuccess("");

      await respondToMembershipRequest(requestId, response);

      setRequests((previous) =>
        previous.map((request) =>
          request.id === requestId
            ? {
                ...request,
                company_response: response,
                responded_at: new Date().toISOString(),
              }
            : request
        )
      );

      setSuccess(
        response === "accepted"
          ? "Membership request accepted successfully."
          : "Membership request declined."
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to update the membership request."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusStyle = (status) => {
    if (["accepted", "active"].includes(status)) {
      return "bg-emerald-50 text-emerald-700";
    }

    if (["declined", "rejected"].includes(status)) {
      return "bg-red-50 text-red-700";
    }

    if (status === "suspended") {
      return "bg-slate-100 text-slate-700";
    }

    return "bg-amber-50 text-amber-700";
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <RefreshCw className="animate-spin text-blue-600" size={30} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-blue-600">
              INDUSTRIAL ASSOCIATION CONNECT
            </p>

            <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
              Membership Requests
            </h1>

            <p className="mt-2 text-slate-500">
Review association invitations and track membership requests submitted by your company.
            </p>
          </div>

          <button
            onClick={loadRequests}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mt-6 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div className="mt-6 flex gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle2 size={19} className="shrink-0" />
            {success}
          </div>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Total requests</p>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              {requests.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Pending responses</p>
            <p className="mt-2 text-3xl font-extrabold text-amber-600">
              {requests.filter((r) => r.company_response === "pending").length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Accepted invitations</p>
            <p className="mt-2 text-3xl font-extrabold text-emerald-600">
              {requests.filter((r) => r.request_origin !== "company_request" && r.company_response === "accepted").length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Requests awaiting association review</p>
            <p className="mt-2 text-3xl font-extrabold text-blue-700">
              {requests.filter((r) => r.request_origin === "company_request" && r.membership_status === "pending").length}
            </p>
          </div>
        </div>

        <div className="mt-8">
          {requests.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
              <Building2 className="mx-auto text-slate-300" size={45} />

              <h2 className="mt-5 text-xl font-bold text-slate-800">
                No membership requests yet
              </h2>

              <p className="mt-2 text-sm text-slate-500">
Invitations from associations and decisions on your company's membership requests will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {requests.map((request) => {
                const associationName =
                  request.association?.association_name ||
                  request.association_name ||
                  `Industrial Association #${request.association_id}`;

                const pending = request.request_origin !== "company_request" && request.company_response === "pending";
                const displayedResponse = request.request_origin === "company_request"
                  ? request.membership_status
                  : request.company_response;

                return (
                  <div
                    key={request.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                          <Building2 size={24} />
                        </div>

                        <div>
                          <h2 className="text-lg font-bold text-slate-900">
                            {associationName}
                          </h2>

                          <p className="mt-1 text-sm text-slate-500">
                            {request.request_origin === "company_request" ? "Membership request submitted by your company" : "Membership invitation"}
                          </p>

                          <p className="mt-3 text-sm text-slate-600">
                            {request.notes || "No additional message provided."}
                          </p>

                          <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                            <Clock3 size={14} />
                            Requested{" "}
                            {request.created_at
                              ? new Date(request.created_at).toLocaleDateString()
                              : "Date unavailable"}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-2 text-xs font-bold ${getStatusStyle(
                          displayedResponse
                        )}`}
                      >
                        {displayedResponse === "pending" ? (
                          <Clock3 size={14} />
                        ) : displayedResponse === "accepted" ? (
                          <CheckCircle2 size={14} />
                        ) : (
                          <XCircle size={14} />
                        )}

                        {request.request_origin === "company_request" ? `Association decision: ${displayedResponse}` : displayedResponse || "pending"}
                      </span>
                    </div>

                    <div className="mt-6 border-t border-slate-100 pt-5">
                      <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
                        <span>
                          Membership status:
                          <strong className="ml-2 text-slate-700">
                            {request.membership_status}
                          </strong>
                        </span>
                      </div>

                      {pending && request.membership_status === "pending" && (
                        <div className="mt-5 flex flex-wrap gap-3">
                          <button
                            disabled={processingId === request.id}
                            onClick={() =>
                              handleResponse(request.id, "accepted")
                            }
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                          >
                            <CheckCircle2 size={17} />
                            Accept Request
                          </button>

                          <button
                            disabled={processingId === request.id}
                            onClick={() =>
                              handleResponse(request.id, "declined")
                            }
                            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                          >
                            <XCircle size={17} />
                            Decline Request
                          </button>
                        </div>
                      )}

                      {pending && request.membership_status !== "pending" && (
                        <p className="mt-4 text-sm text-amber-700">
                          This is an older membership record and cannot receive a response through the current workflow.
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MyMembershipRequests;
