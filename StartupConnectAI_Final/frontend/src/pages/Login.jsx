
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Network,
  ShieldCheck,
  UserRound,
  Rocket,
  Building2,
  Factory,
  Building,
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";
import api from "../services/api.js";

const ACCOUNT_TYPES = {
  customer: {
    label: "Customer",
    description: "Discover products, services and business opportunities.",
    icon: UserRound,
    role: "customer",
  },
  startup: {
    label: "Startup",
    description: "Grow your startup and connect with business opportunities.",
    icon: Rocket,
    role: "startup",
  },
  "business-organization": {
    label: "Business Organization",
    description: "Manage your business and connect with customers.",
    icon: Building2,
    role: "business_organization",
  },
  "industrial-association": {
    label: "Industrial Association",
    description: "Manage member companies and industrial collaborations.",
    icon: Factory,
    role: "industrial_association",
  },
  "member-company": {
    label: "Member Company",
    description: "Connect with associations and industry opportunities.",
    icon: Building,
    role: "member_company",
  },
};

function Login() {
  const { login } = useAuth();
  const location = useLocation();

  const selectedKey = location.pathname.split("/").pop();
  const account = ACCOUNT_TYPES[selectedKey];

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!account) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900">
            Invalid account type
          </h2>
          <Link
            to="/select-role"
            className="mt-4 inline-block font-semibold text-blue-600"
          >
            Back to account selection
          </Link>
        </div>
      </div>
    );
  }

  const AccountIcon = account.icon;

  const handleChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email: formData.email.trim(),
        password: formData.password,
      });
      const data = response.data;

      const actualRole = String(data.user?.role || "").toLowerCase();

      if (actualRole !== account.role) {
        throw new Error(
          `Account type mismatch. This account is registered as "${actualRole.replaceAll("_", " ")}". Please select the correct account type.`
        );
      }

      login(data.access_token, data.user);
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(
        detail || (err.code === "ERR_NETWORK"
          ? "Unable to connect to the server. Please check whether the backend is running."
          : err.message || "Login failed. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="grid min-h-screen lg:grid-cols-2">

        {/* BRAND PANEL */}
        <div className="relative hidden overflow-hidden bg-slate-950 px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-32 top-20 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl" />

          <Link to="/" className="relative z-10 flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-3">
              <Network size={24} />
            </div>
            <div>
              <p className="text-xl font-extrabold">
                Startup<span className="text-blue-400">Connect</span>
              </p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">
                AI Business Ecosystem
              </p>
            </div>
          </Link>

          <div className="relative z-10 max-w-xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/10 px-4 py-2 text-xs font-semibold text-blue-300">
              <ShieldCheck size={15} />
              Secure role-based access
            </div>

            <h1 className="text-5xl font-extrabold leading-tight">
              Your next opportunity begins with a{" "}
              <span className="text-blue-400">connection.</span>
            </h1>

            <p className="mt-6 max-w-md text-base leading-8 text-slate-400">
              Access your dedicated workspace and connect with the
              Startup Connect AI business ecosystem.
            </p>

            <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-6">
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-blue-500/15 p-3 text-blue-400">
                  <AccountIcon size={28} />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Signing in as
                  </p>
                  <p className="mt-1 text-xl font-bold text-white">
                    {account.label}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-7 text-slate-400">
                {account.description}
              </p>
            </div>
          </div>

          <p className="relative z-10 text-xs text-slate-500">
            © {new Date().getFullYear()} Startup Connect AI. All rights reserved.
          </p>
        </div>

        {/* LOGIN FORM */}
        <div className="flex items-center justify-center px-5 py-12 sm:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md"
          >
            <Link
              to="/select-role"
              className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
            >
              <ArrowRight size={16} className="rotate-180" />
              Change account type
            </Link>

            <div className="mb-9">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700">
                <AccountIcon size={15} />
                {account.label} Account
              </div>

              <h2 className="text-4xl font-extrabold tracking-tight text-slate-950">
                Welcome back!
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Sign in to your {account.label.toLowerCase()} account
                to continue.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your registered email"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-12 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-blue-600 py-4 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : `Sign in as ${account.label}`}
                {!loading && <ArrowRight size={18} />}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-slate-500">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-bold text-blue-600 hover:text-blue-700"
              >
                Create an account
              </Link>
            </p>

            <p className="mt-10 text-center text-xs leading-6 text-slate-400">
              Your account role and permissions are verified securely.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default Login;
