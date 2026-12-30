
import { useCallback, useEffect, useState } from "react";
import {
  MessageCircle,
  Send,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext.jsx";

function formatMessageDate(value) {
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

export default function EnquiryConversation({ enquiryId }) {
  const { user } = useAuth();

  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const loadMessages = useCallback(async () => {
    if (!enquiryId) {
      setError("A valid enquiry is required to open this conversation.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/customer-enquiries/${enquiryId}/messages`
      );

      const data = response.data;

      setMessages(
        Array.isArray(data)
          ? data
          : Array.isArray(data?.items)
            ? data.items
            : []
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load this conversation. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [enquiryId]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const sendMessage = async (event) => {
    event.preventDefault();

    const cleanMessage = draft.trim();

    if (!cleanMessage || sending || !enquiryId) {
      return;
    }

    try {
      setSending(true);
      setError("");

      const response = await api.post(
        `/customer-enquiries/${enquiryId}/messages`,
        { message: cleanMessage }
      );

      if (response.data) {
        setMessages((current) => {
          const alreadyExists = current.some(
            (item) => item.id === response.data.id
          );

          return alreadyExists
            ? current
            : [...current, response.data];
        });
      }

      setDraft("");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to send your message. Please try again."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="mt-5 rounded-2xl border border-blue-100 bg-blue-50/50 p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 font-bold text-slate-900">
            <MessageCircle size={19} />
            Conversation
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Messages are visible to the customer and the associated business.
          </p>
        </div>

        <button
          type="button"
          onClick={loadMessages}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={14}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <div
        aria-live="polite"
        className="max-h-96 space-y-3 overflow-y-auto rounded-xl bg-white p-3 sm:p-4"
      >
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500">
            <RefreshCw size={16} className="animate-spin" />
            Loading conversation...
          </div>
        ) : messages.length === 0 ? (
          <div className="py-8 text-center">
            <MessageCircle
              size={30}
              className="mx-auto mb-3 text-slate-300"
            />

            <p className="text-sm font-medium text-slate-600">
              No messages yet
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Send a message to start the conversation.
            </p>
          </div>
        ) : (
          messages.map((item) => {
            const own = item.sender_id === user?.id;

            return (
              <div
                key={item.id}
                className={`flex ${
                  own ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 sm:max-w-[80%] ${
                    own
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-800"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words text-sm leading-6">
                    {item.message}
                  </p>

                  <p
                    className={`mt-2 text-[10px] ${
                      own ? "text-blue-100" : "text-slate-400"
                    }`}
                  >
                    {own ? "You" : "Other participant"}
                    {" · "}
                    {formatMessageDate(item.created_at)}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={sendMessage} className="mt-3 space-y-2">
        <label
          htmlFor={`enquiry-message-${enquiryId}`}
          className="text-xs font-semibold text-slate-600"
        >
          Write a message
        </label>

        <div className="flex flex-col gap-2 sm:flex-row">
          <textarea
            id={`enquiry-message-${enquiryId}`}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={5000}
            rows={2}
            placeholder="Write your message here..."
            disabled={sending}
            className="min-h-12 min-w-0 flex-1 resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-400 disabled:bg-slate-50"
          />

          <button
            type="submit"
            disabled={!draft.trim() || sending || loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {sending ? (
              <RefreshCw size={16} className="animate-spin" />
            ) : (
              <Send size={16} />
            )}

            {sending ? "Sending..." : "Send"}
          </button>
        </div>

        <p className="text-right text-xs text-slate-400">
          {draft.length}/5000 characters
        </p>
      </form>
    </section>
  );
}
