import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Mail,
  ShieldCheck,
  LayoutDashboard,
  Save,
  PencilLine,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../services/api.js";

function CustomerAccount() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ full_name: user?.full_name || "", email: user?.email || "" });
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setForm({ full_name: user?.full_name || "", email: user?.email || "" });
  }, [user?.full_name, user?.email]);

  const fullName = user?.full_name || "Customer";
  const email = user?.email || "Email not available";
  const role = String(user?.role || "customer")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const { data } = await api.put("/auth/me", {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
      });
      updateUser(data);
      setEditing(false);
      setSuccess("Your account details have been updated.");
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(Array.isArray(detail) ? detail.map((item) => item.msg).join("; ") : detail || "Unable to update your account. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-10">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-600 p-2.5 text-white"><UserRound size={22} /></div>
          <div><h1 className="text-lg font-extrabold">My Account</h1><p className="text-xs text-slate-500">Customer account information</p></div>
        </div>
        <button onClick={() => navigate("/dashboard")} className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"><ArrowLeft size={17} />Dashboard</button>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-10">
        <div className="rounded-3xl bg-slate-950 p-8 text-white sm:p-10">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-2xl font-extrabold">{fullName.charAt(0).toUpperCase()}</div>
          <h2 className="mt-6 text-3xl font-extrabold">{fullName}</h2>
          <p className="mt-2 text-sm text-slate-400">Manage your customer details and marketplace activity.</p>
          <span className="mt-5 inline-flex rounded-full border border-blue-400/30 bg-blue-400/10 px-4 py-2 text-xs font-semibold text-blue-300">{role}</span>
        </div>

        {error && <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
        {success && <div role="status" className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">{success}</div>}

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><h3 className="text-lg font-extrabold text-slate-900">Personal Information</h3><p className="mt-1 text-sm text-slate-500">Your registered account details.</p></div>
            {!editing && <button onClick={() => { setError(""); setSuccess(""); setEditing(true); }} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"><PencilLine size={16}/>Edit details</button>}
          </div>

          {editing ? (
            <form onSubmit={handleSave} className="mt-7 space-y-5">
              <label className="block"><span className="mb-2 block text-xs font-bold text-slate-500">FULL NAME</span><input required minLength={2} maxLength={150} value={form.full_name} onChange={(event) => setForm((old) => ({ ...old, full_name: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label>
              <label className="block"><span className="mb-2 block text-xs font-bold text-slate-500">EMAIL ADDRESS</span><input required type="email" value={form.email} onChange={(event) => setForm((old) => ({ ...old, email: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" /></label>
              <div className="flex flex-wrap gap-3"><button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"><Save size={16}/>{saving ? "Saving…" : "Save changes"}</button><button type="button" onClick={() => { setForm({ full_name: user?.full_name || "", email: user?.email || "" }); setEditing(false); setError(""); }} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"><X size={16}/>Cancel</button></div>
            </form>
          ) : (
            <div className="mt-7 space-y-5"><InfoRow icon={<UserRound size={20}/>} label="Full Name" value={fullName}/><InfoRow icon={<Mail size={20}/>} label="Email Address" value={email}/><InfoRow icon={<ShieldCheck size={20}/>} label="Account Type" value={role}/></div>
          )}
        </section>

        <section className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-6">
          <h3 className="font-bold text-blue-900">Your customer workspace</h3>
          <p className="mt-2 text-sm leading-6 text-blue-800">Explore products and services offered by businesses, submit enquiries and track your marketplace activity.</p>
          <button onClick={() => navigate("/market-connect/my-enquiries")} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700">View My Enquiries</button>
        </section>
        <button onClick={() => navigate("/dashboard")} className="mt-7 flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-blue-600"><LayoutDashboard size={18}/>Back to Dashboard</button>
      </main>
    </div>
  );
}

function InfoRow({ icon, label, value }) {
  return <div className="flex items-center gap-4 border-b border-slate-100 pb-5 last:border-0 last:pb-0"><div className="rounded-xl bg-blue-50 p-3 text-blue-600">{icon}</div><div className="min-w-0"><p className="text-xs font-semibold text-slate-400">{label}</p><p className="mt-1 break-all text-sm font-bold text-slate-800">{value}</p></div></div>;
}

export default CustomerAccount;
