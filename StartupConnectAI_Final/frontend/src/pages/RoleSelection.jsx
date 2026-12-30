
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Network,
  ArrowRight,
  UserRound,
  Rocket,
  Building2,
  Factory,
  Building,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const roles = [
  {
    id: "customer",
    title: "Customer",
    description:
      "Discover innovative products, explore business services and connect with startups.",
    icon: UserRound,
    route: "/login/customer",
    tag: "Explore opportunities",
  },
  {
    id: "startup",
    title: "Startup",
    description:
      "Showcase your startup, reach buyers and submit solutions to industrial challenges.",
    icon: Rocket,
    route: "/login/startup",
    tag: "Grow your startup",
  },
  {
    id: "business_organization",
    title: "Business Organization",
    description:
      "Buy from marketplace providers and sell your organization's own offerings.",
    icon: Building2,
    route: "/login/business-organization",
    tag: "Build connections",
  },
  {
    id: "industrial_association",
    title: "Industrial Association",
    description:
      "Manage member companies, publish industrial challenges and enable collaboration.",
    icon: Factory,
    route: "/login/industrial-association",
    tag: "Connect industries",
  },
  {
    id: "member_company",
    title: "Member Company",
    description:
      "Manage association invitations and submit solutions to published industry challenges.",
    icon: Building,
    route: "/login/member-company",
    tag: "Join the ecosystem",
  },
];

function RoleSelection() {
  return (
    <div className="min-h-screen overflow-hidden bg-slate-50">
      {/* HEADER */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Link to="/" className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-3 text-white shadow-lg shadow-blue-600/20">
              <Network size={25} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-950">
                Startup<span className="text-blue-600">Connect</span>
              </h1>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                Market & Industry Connect
              </p>
            </div>
          </Link>

          <Link
            to="/"
            className="hidden text-sm font-semibold text-slate-500 transition hover:text-blue-600 sm:block"
          >
            Back to home
          </Link>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-7xl px-6 py-14 lg:px-10 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700">
            <Sparkles size={15} />
            Choose your workspace
          </div>

          <h2 className="text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
            One ecosystem.
            <span className="block text-blue-600">
              Multiple opportunities.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-500 sm:text-lg">
            Choose the account that matches your organization. Your workspace, permissions and available workflows will be based on this registered role.
          </p>
        </motion.div>

        {/* ROLE CARDS */}
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {roles.map((role, index) => {
            const Icon = role.icon;

            return (
              <motion.div
                key={role.id}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.08,
                }}
                className="group"
              >
                <Link
                  to={role.route}
                  className="flex h-full min-h-[270px] flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-900/5"
                >
                  <div className="flex items-start justify-between">
                    <div className="rounded-2xl bg-blue-50 p-4 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                      <Icon size={27} strokeWidth={1.8} />
                    </div>

                    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                      {role.tag}
                    </span>
                  </div>

                  <h3 className="mt-7 text-xl font-extrabold text-slate-900">
                    {role.title}
                  </h3>

                  <p className="mt-3 flex-1 text-sm leading-7 text-slate-500">
                    {role.description}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                    <span className="text-sm font-bold text-blue-600">
                      Continue as {role.title}
                    </span>

                    <ArrowRight
                      size={19}
                      className="text-blue-600 transition group-hover:translate-x-1"
                    />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* SECURITY INFORMATION */}
        <div className="mx-auto mt-12 flex max-w-3xl items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-center">
          <ShieldCheck className="shrink-0 text-emerald-600" size={23} />

          <p className="text-xs leading-6 text-slate-500 sm:text-sm">
            Secure role-based access. Your account permissions and
            dashboard are determined by your registered account.
          </p>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-white px-6 py-6 text-center">
        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} Startup Connect AI. All rights reserved.
        </p>
      </footer>
    </div>
  );
}

export default RoleSelection;
