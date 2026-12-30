import { useCallback, useEffect, useState } from "react";
import { Building2, CheckCircle2, MapPin, RefreshCw, Search, Send, ShieldCheck } from "lucide-react";
import api from "../services/api.js";
import { getMyMembershipRequests, requestAssociationMembership } from "../services/memberCompanyService.js";

export default function DiscoverAssociations() {
  const [associations, setAssociations] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [requestingId, setRequestingId] = useState(null);
  const [requestedIds, setRequestedIds] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadAssociations = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const [associationResponse, membershipRecords] = await Promise.all([
        api.get("/industrial-associations/"),
        getMyMembershipRequests(),
      ]);
      setAssociations(Array.isArray(associationResponse.data) ? associationResponse.data : []);
      setRequestedIds((Array.isArray(membershipRecords) ? membershipRecords : []).map((record) => record.association_id));
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load verified associations.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAssociations(); }, [loadAssociations]);

  const requestMembership = async (association) => {
    if (requestingId) return;
    try {
      setRequestingId(association.id);
      setError("");
      setNotice("");
      await requestAssociationMembership(association.id);
      setRequestedIds((current) => [...current, association.id]);
      setNotice(`Membership request sent to ${association.association_name}.`);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to send the membership request.");
    } finally {
      setRequestingId(null);
    }
  };

  const filtered = associations.filter((item) => `${item.association_name} ${item.industry_sector} ${item.city} ${item.state}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div><p className="text-xs font-extrabold uppercase tracking-[.18em] text-blue-700">Industrial Association Connect</p><h1 className="mt-2 text-3xl font-extrabold text-slate-950">Discover associations</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Explore verified industrial associations and request membership for your company.</p></div>
          <button onClick={loadAssociations} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700"><RefreshCw size={16}/> Refresh</button>
        </div>
        <div className="mt-7 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4"><Search size={18} className="text-slate-400"/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search association, industry or location" className="w-full bg-transparent py-4 text-sm outline-none"/></div>
        {error && <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
        {notice && <div role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</div>}
        {loading ? <div className="py-20 text-center text-slate-500"><RefreshCw className="mx-auto mb-3 animate-spin"/>Loading verified associations…</div> : filtered.length === 0 ? <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-12 text-center"><Building2 className="mx-auto text-slate-300" size={38}/><h2 className="mt-4 text-lg font-bold text-slate-800">No associations found</h2><p className="mt-2 text-sm text-slate-500">Try another search term or check again later.</p></div> : <div className="mt-7 grid gap-5 md:grid-cols-2">{filtered.map((association) => { const requested = requestedIds.includes(association.id); return <article key={association.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-start justify-between gap-4"><div className="flex items-start gap-3"><span className="rounded-xl bg-blue-50 p-3 text-blue-700"><Building2 size={22}/></span><div><h2 className="text-lg font-extrabold text-slate-950">{association.association_name}</h2><p className="mt-1 text-sm text-slate-500">{association.industry_sector}</p></div></div><span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700"><ShieldCheck size={13}/> Verified</span></div><p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">{association.description || "No association description provided."}</p><div className="mt-4 flex items-center gap-2 text-xs text-slate-500"><MapPin size={14}/>{[association.city, association.state, association.country].filter(Boolean).join(", ")}</div><button disabled={requested || requestingId === association.id} onClick={() => requestMembership(association)} className={`mt-6 inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold ${requested ? "bg-emerald-50 text-emerald-700" : "bg-blue-700 text-white hover:bg-blue-800"}`}>{requested ? <><CheckCircle2 size={16}/> Request sent</> : <><Send size={16}/>{requestingId === association.id ? "Sending request…" : "Request membership"}</>}</button></article>; })}</div>}
      </div>
    </div>
  );
}
