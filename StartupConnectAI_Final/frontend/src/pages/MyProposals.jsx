import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, RefreshCw, FileText, Clock3, CheckCircle2, XCircle, MessageSquare, Search } from "lucide-react";
import api from "../services/api";

const statusStyle = {
  submitted: "bg-blue-50 text-blue-700 border-blue-200",
  under_review: "bg-amber-50 text-amber-700 border-amber-200",
  accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};
const label = (value = "submitted") => value.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());

export default function MyProposals() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const { data } = await api.get("/challenge-submissions/my-submissions"); setItems(Array.isArray(data) ? data : []); }
    catch (err) { setError(err.response?.data?.detail || "Unable to load your challenge submissions."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const filtered = useMemo(() => items.filter((x) => `${x.proposal_title} ${x.solution_description} ${x.challenge_id}`.toLowerCase().includes(query.toLowerCase())), [items, query]);
  return <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-8"><div className="mx-auto max-w-6xl">
    <button onClick={() => navigate("/dashboard")} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700"><ArrowLeft size={17}/> Dashboard</button>
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-violet-600">Industrial Association Connect</p><h1 className="mt-2 text-3xl font-black text-slate-950">My challenge submissions</h1><p className="mt-2 text-slate-600">Track submissions, association feedback and review decisions.</p></div><button onClick={load} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"><RefreshCw size={16}/> Refresh</button></div>
    <div className="mb-5 grid gap-3 sm:grid-cols-4">{[["Total", items.length, FileText],["Awaiting review", items.filter(x=>["submitted","under_review"].includes(x.status)).length, Clock3],["Accepted", items.filter(x=>x.status==="accepted").length, CheckCircle2],["Rejected", items.filter(x=>x.status==="rejected").length, XCircle]].map(([name,count,Icon])=><div key={name} className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center justify-between text-sm font-semibold text-slate-500">{name}<Icon size={17}/></div><p className="mt-2 text-2xl font-black text-slate-900">{count}</p></div>)}</div>
    <div className="mb-5 flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4"><Search size={18} className="text-slate-400"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search your submissions" className="w-full bg-transparent py-3 text-sm outline-none"/></div>
    {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    {loading ? <div className="rounded-2xl bg-white p-12 text-center text-slate-500">Loading submissions…</div> : filtered.length === 0 ? <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center"><FileText className="mx-auto text-slate-300" size={34}/><h2 className="mt-3 font-bold text-slate-800">No submissions found</h2><p className="mt-1 text-sm text-slate-500">Explore published industrial challenges and submit a solution to see it here.</p><button onClick={()=>navigate("/industry-connect/challenges/discover")} className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700">Discover challenges</button></div> : <div className="grid gap-4">{filtered.map(item=><article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-slate-400">Submission #{item.id} · Challenge #{item.challenge_id}</p><h2 className="mt-2 text-lg font-extrabold text-slate-900">{item.proposal_title}</h2></div><span className={`rounded-full border px-3 py-1 text-xs font-bold ${statusStyle[item.status] || "bg-slate-50 text-slate-600"}`}>{label(item.status)}</span></div><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">{item.solution_description}</p><div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-slate-500"><span>Timeline: {item.proposed_timeline || "Not specified"}</span><span>Budget: {item.proposed_budget || "Not specified"}</span><span>Submitted: {new Date(item.created_at).toLocaleDateString("en-IN")}</span></div>{item.association_feedback && <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/70 p-4"><p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-blue-800"><MessageSquare size={15}/> Association feedback</p><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-blue-950">{item.association_feedback}</p></div>}</article>)}</div>}
  </div></main>;
}
