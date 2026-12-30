
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext.jsx";

const initialForm = {
  business_name: "",
  business_type: "Startup",
  industry: "",
  description: "",
  website: "",
  location: "",
  contact_email: "",
  contact_phone: "",
};

function BusinessProfile() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const role = String(user?.role || "startup").toLowerCase();
  const profileTitle = role === "member_company" ? "Company Profile" : role === "business_organization" ? "Organization Profile" : "Business Profile";
  const roleBusinessType = role === "member_company" ? "Member Company" : role === "business_organization" ? "Business Organization" : "Startup";

  const [form, setForm] = useState(() => ({ ...initialForm, business_type: roleBusinessType }));
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/business-profile/me");
      const data = response.data;

      setProfile(data);
      setForm({
        business_name: data.business_name || "",
        business_type: data.business_type || "",
        industry: data.industry || "",
        description: data.description || "",
        website: data.website || "",
        location: data.location || "",
        contact_email: data.contact_email || "",
        contact_phone: data.contact_phone || "",
      });
    } catch (err) {
      if (err.response?.status === 404) {
        setProfile(null);
        setEditing(true);
      } else {
        setError(
          err.response?.data?.detail ||
          "Unable to load your business profile."
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      ...form,
      website: form.website.trim() || null,
      contact_email: form.contact_email.trim() || null,
      contact_phone: form.contact_phone.trim() || null,
    };

    try {
      let response;

      if (profile) {
        response = await api.put("/business-profile/me", payload);
        setSuccess("Business profile updated successfully!");
      } else {
        response = await api.post("/business-profile/", payload);
        setSuccess("Business profile created successfully!");
      }

      setProfile(response.data);
      setEditing(false);
      setForm({
        business_name: response.data.business_name || "",
        business_type: response.data.business_type || "",
        industry: response.data.industry || "",
        description: response.data.description || "",
        website: response.data.website || "",
        location: response.data.location || "",
        contact_email: response.data.contact_email || "",
        contact_phone: response.data.contact_phone || "",
      });
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to save your business profile. Please check your information."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="font-semibold text-slate-600">
          Loading business profile...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-4xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
              Business Management
            </p>

            <h1 className="mt-2 text-3xl font-extrabold text-slate-900">
              {profileTitle}
            </h1>

            <p className="mt-2 text-slate-600">
              Manage your organization information and business identity.
            </p>
          </div>

          <button
            onClick={() => navigate("/dashboard")}
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-100"
          >
            Back to Dashboard
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        {!profile && !editing && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">
              No business profile found
            </h2>
            <p className="mt-2 text-slate-600">
              Create your organization profile before publishing marketplace listings.
            </p>

            <button
              onClick={() => setEditing(true)}
              className="mt-6 rounded-xl bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-700"
            >
              Create Business Profile
            </button>
          </div>
        )}

        {profile && !editing && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    {profile.business_name}
                  </h2>
                  <p className="mt-2 text-slate-500">
                    {profile.business_type} · {profile.industry}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                    profile.is_verified
                      ? "bg-green-100 text-green-700"
                      : "bg-amber-100 text-amber-700"
                  }`}>
                    {profile.is_verified ? "Verified" : "Not verified"}
                  </span>

                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                    profile.is_active
                      ? "bg-blue-100 text-blue-700"
                      : "bg-red-100 text-red-700"
                  }`}>
                    {profile.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid gap-6 p-6 sm:grid-cols-2 sm:p-8">
              <div className="sm:col-span-2">
                <p className="text-xs font-bold uppercase text-slate-400">
                  Description
                </p>
                <p className="mt-2 leading-7 text-slate-700">
                  {profile.description}
                </p>
              </div>

              <Info label="Location" value={profile.location} />
              <Info label="Website" value={profile.website} />
              <Info label="Contact email" value={profile.contact_email} />
              <Info label="Contact phone" value={profile.contact_phone} />
            </div>

            <div className="border-t border-slate-200 p-6 sm:px-8">
              <button
                onClick={() => {
                  setSuccess("");
                  setError("");
                  setEditing(true);
                }}
                className="rounded-xl bg-blue-600 px-6 py-3 font-bold text-white hover:bg-blue-700"
              >
                Edit Business Profile
              </button>
            </div>
          </div>
        )}

        {editing && (
          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {profile ? "Update your profile" : `Create your ${role === "member_company" ? "company" : role === "business_organization" ? "organization" : "business"} profile`}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Enter accurate details about your {role === "member_company" ? "company" : role === "business_organization" ? "organization" : "startup"}.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Business name"
                name="business_name"
                value={form.business_name}
                onChange={handleChange}
                required
                placeholder="TechNova AI Solutions"
              />

              <Field
                label="Business type"
                name="business_type"
                value={form.business_type}
                onChange={handleChange}
                required
                placeholder={roleBusinessType}
              />

              <Field
                label="Industry"
                name="industry"
                value={form.industry}
                onChange={handleChange}
                required
                placeholder="Artificial Intelligence"
              />

              <Field
                label="Location"
                name="location"
                value={form.location}
                onChange={handleChange}
                required
                placeholder="Kalaburagi, Karnataka, India"
              />

              <Field
                label="Website (optional)"
                name="website"
                value={form.website}
                onChange={handleChange}
                placeholder="https://example.com"
              />

              <Field
                label="Contact email (optional)"
                name="contact_email"
                type="email"
                value={form.contact_email}
                onChange={handleChange}
                placeholder="business@example.com"
              />

              <Field
                label="Contact phone (optional)"
                name="contact_phone"
                value={form.contact_phone}
                onChange={handleChange}
                placeholder="Enter contact number"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Business description *
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                required
                minLength={20}
                maxLength={5000}
                rows={5}
                placeholder={`Describe your ${role === "member_company" ? "company" : role === "business_organization" ? "organization" : "startup"}, its capabilities and expertise...` }
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {form.description.length}/5000 characters
              </p>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-7 py-3 font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : profile
                    ? "Save Changes"
                    : "Create Business Profile"}
              </button>

              {profile && (
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setError("");
                    setSuccess("");
                  }}
                  className="rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}

      </div>
    </div>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  required,
  placeholder,
  type = "text",
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-bold text-slate-700">
        {label} {required && "*"}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-2 break-words font-medium text-slate-700">
        {value || "Not provided"}
      </p>
    </div>
  );
}

export default BusinessProfile;
