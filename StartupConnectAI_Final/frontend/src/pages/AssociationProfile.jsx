
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  Save,
  ArrowLeft,
  Globe,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Pencil,
  X,
} from "lucide-react";
import api from "../services/api";

const EMPTY = {
  association_name: "",
  registration_number: "",
  industry_sector: "",
  description: "",
  address: "",
  city: "",
  state: "Karnataka",
  country: "India",
  contact_email: "",
  contact_phone: "",
  website: "",
};

const fieldClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100";

function getErrorMessage(error) {
  const detail = error.response?.data?.detail;

  if (typeof detail === "string") return detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg || "Invalid input").join(", ");
  }

  return "Something went wrong. Please try again.";
}

function validate(form) {
  if (form.association_name.trim().length < 3) {
    return "Association name must contain at least 3 characters.";
  }

  if (form.association_name.trim().length > 200) {
    return "Association name cannot exceed 200 characters.";
  }

  if (form.registration_number.trim().length < 3) {
    return "Registration number must contain at least 3 characters.";
  }

  if (form.registration_number.trim().length > 100) {
    return "Registration number cannot exceed 100 characters.";
  }

  if (form.industry_sector.trim().length < 2) {
    return "Industry sector must contain at least 2 characters.";
  }

  if (form.industry_sector.trim().length > 150) {
    return "Industry sector cannot exceed 150 characters.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contact_email.trim())) {
    return "Enter a valid contact email address.";
  }

  if (form.city.trim().length < 2) {
    return "Enter a valid city.";
  }

  if (form.state.trim().length < 2) {
    return "Enter a valid state.";
  }

  if (form.country.trim().length < 2) {
    return "Enter a valid country.";
  }

  if (form.address.trim().length > 300) {
    return "Address cannot exceed 300 characters.";
  }

  if (form.contact_phone.trim().length > 20) {
    return "Contact phone cannot exceed 20 characters.";
  }

  if (form.website.trim()) {
    try {
      const url = new URL(form.website.trim());

      if (!["http:", "https:"].includes(url.protocol)) {
        return "Website must use HTTP or HTTPS.";
      }

      if (form.website.trim().length > 255) {
        return "Website URL cannot exceed 255 characters.";
      }
    } catch {
      return "Enter a valid website URL beginning with http:// or https://.";
    }
  }

  return "";
}

export default function AssociationProfile() {
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const { data } = await api.get("/industrial-associations/me");

        if (!active) return;

        setProfile(data);
        setForm({ ...EMPTY, ...data });
      } catch (err) {
        if (!active) return;

        if (err.response?.status === 404) {
          setEditing(true);
        } else {
          setError(getErrorMessage(err));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  const change = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const save = async (event) => {
    event.preventDefault();

    if (saving) return;

    const validationError = validate(form);

    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      association_name: form.association_name.trim(),
      industry_sector: form.industry_sector.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      country: form.country.trim(),
      contact_email: form.contact_email.trim(),
      registration_number: form.registration_number.trim(),
      description: form.description.trim() || null,
      address: form.address.trim() || null,
      contact_phone: form.contact_phone.trim() || null,
      website: form.website.trim() || null,
    };

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = profile
        ? await api.put("/industrial-associations/me", payload)
        : await api.post("/industrial-associations/", payload);

      setProfile(response.data);
      setForm({ ...EMPTY, ...response.data });
      setEditing(false);

      setSuccess(
        profile
          ? "Association profile updated successfully."
          : "Association profile registered successfully. Verification is pending."
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
          <RefreshCw size={20} className="animate-spin" />
          Loading association profile...
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700"
        >
          <ArrowLeft size={17} />
          Dashboard
        </button>

        <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Industrial Association Connect
            </p>

            <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950">
              Association Profile
            </h1>

            <p className="mt-2 max-w-2xl text-slate-600">
              Maintain the official association information visible to member
              companies and other platform participants.
            </p>
          </div>

          {profile && !editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(true);
                setError("");
                setSuccess("");
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
            >
              <Pencil size={16} />
              Edit profile
            </button>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
          >
            <CheckCircle size={18} className="mt-0.5 shrink-0" />
            {success}
          </div>
        )}

        {profile && !editing ? (
          <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-900 p-8 text-white">
              <div className="flex items-center gap-4">
                <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/10">
                  <Building2 size={28} />
                </div>

                <div className="min-w-0">
                  <h2 className="break-words text-2xl font-extrabold">
                    {profile.association_name}
                  </h2>

                  <p className="mt-1 text-sm text-blue-100">
                    {profile.industry_sector}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
                  {profile.is_active ? "Active" : "Inactive"}
                </span>

                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
                  {profile.is_verified
                    ? "Verified"
                    : "Verification pending"}
                </span>
              </div>
            </div>

            {!profile.is_verified && (
              <div className="border-b border-amber-200 bg-amber-50 px-7 py-4 text-sm text-amber-800">
                Your association profile is awaiting administrator verification.
                Public association discovery only displays verified, active
                associations.
              </div>
            )}

            <div className="grid gap-5 p-7 sm:grid-cols-2">
              <Info
                icon={ShieldCheck}
                label="Registration number"
                value={profile.registration_number}
              />

              <Info
                icon={Building2}
                label="Industry sector"
                value={profile.industry_sector}
              />

              <Info
                icon={MapPin}
                label="Location"
                value={[
                  profile.address,
                  profile.city,
                  profile.state,
                  profile.country,
                ]
                  .filter(Boolean)
                  .join(", ")}
              />

              <Info
                icon={Mail}
                label="Contact email"
                value={profile.contact_email}
              />

              <Info
                icon={Phone}
                label="Contact phone"
                value={profile.contact_phone}
              />

              <Info
                icon={Globe}
                label="Website"
                value={profile.website}
              />

              <div className="sm:col-span-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  About the association
                </p>

                <p className="mt-2 whitespace-pre-wrap leading-7 text-slate-700">
                  {profile.description || "No description provided."}
                </p>
              </div>
            </div>
          </section>
        ) : (
          <form
            onSubmit={save}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="mb-7 flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-700">
                <Building2 />
              </div>

              <div>
                <h2 className="font-extrabold text-slate-900">
                  {profile
                    ? "Update association details"
                    : "Register your association"}
                </h2>

                <p className="text-sm text-slate-500">
                  Fields marked * are required.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Association name *"
                name="association_name"
                value={form.association_name}
                onChange={change}
                required
                maxLength={200}
              />

              <Field
                label="Registration number *"
                name="registration_number"
                value={form.registration_number}
                onChange={change}
                required
                maxLength={100}
                disabled={Boolean(profile)}
              />

              <Field
                label="Industry sector *"
                name="industry_sector"
                value={form.industry_sector}
                onChange={change}
                required
                maxLength={150}
              />

              <Field
                label="Contact email *"
                name="contact_email"
                type="email"
                value={form.contact_email}
                onChange={change}
                required
              />

              <Field
                label="City *"
                name="city"
                value={form.city}
                onChange={change}
                required
                maxLength={100}
              />

              <Field
                label="State *"
                name="state"
                value={form.state}
                onChange={change}
                required
                maxLength={100}
              />

              <Field
                label="Country *"
                name="country"
                value={form.country}
                onChange={change}
                required
                maxLength={100}
              />

              <Field
                label="Contact phone"
                name="contact_phone"
                value={form.contact_phone}
                onChange={change}
                maxLength={20}
              />

              <Field
                label="Website"
                name="website"
                type="url"
                value={form.website}
                onChange={change}
                maxLength={255}
              />

              <Field
                label="Address"
                name="address"
                value={form.address}
                onChange={change}
                maxLength={300}
              />

              <label className="sm:col-span-2">
                <span className="mb-2 block text-sm font-bold text-slate-700">
                  Association description
                </span>

                <textarea
                  className={fieldClass}
                  rows={4}
                  maxLength={5000}
                  name="description"
                  value={form.description || ""}
                  onChange={change}
                  placeholder="Describe your association, sectors represented and member ecosystem."
                  disabled={saving}
                />

                <span className="mt-1 block text-right text-xs text-slate-400">
                  {(form.description || "").length}/5000 characters
                </span>
              </label>
            </div>

            <div className="mt-8 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  if (profile) {
                    setForm({ ...EMPTY, ...profile });
                    setEditing(false);
                  } else {
                    navigate("/dashboard");
                  }
                  setError("");
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <RefreshCw size={17} className="animate-spin" />
                ) : (
                  <Save size={17} />
                )}

                {saving
                  ? "Saving..."
                  : profile
                    ? "Save changes"
                    : "Create association profile"}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
  disabled = false,
  maxLength,
}) {
  return (
    <label>
      <span className="mb-2 block text-sm font-bold text-slate-700">
        {label}
      </span>

      <input
        className={`${fieldClass} disabled:bg-slate-100`}
        name={name}
        type={type}
        value={value ?? ""}
        onChange={onChange}
        required={required}
        disabled={disabled}
        maxLength={maxLength}
      />
    </label>
  );
}

function Info({ icon: Icon, label, value }) {
  return (
    <div className="flex gap-3">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
          {label}
        </p>

        <p className="mt-1 break-words font-semibold text-slate-800">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}
