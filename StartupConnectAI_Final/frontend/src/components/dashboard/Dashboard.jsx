
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  ChevronDown,
  ClipboardList,
  Factory,
  Inbox,
  LayoutDashboard,
  LogOut,
  MailCheck,
  Network,
  Package,
  Search,
  ShieldCheck,
  Store,
  UserCircle,
  UserRound,
  Users,
  ShoppingBag,
  MessageSquare,
  Compass,
  BriefcaseBusiness,
  Sparkles,
  CircleHelp,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";

const ROLE_CONFIG = {
  customer: {
    title: "Customer workspace",
    description:
      "Discover business solutions, connect with providers and manage your marketplace enquiries.",
    accountPath: "/account",
    menu: [
      ["Explore Marketplace", Store, "/market-connect"],
      ["My Enquiries", Inbox, "/market-connect/my-enquiries"],
      ["Customer Account", UserCircle, "/account"],
    ],
  },
  startup: {
    title: "Startup workspace",
    description:
      "Take your solutions to market and respond to industrial problems.",
    accountPath: "/my-profile",
    menu: [
      ["Marketplace", Store, "/market-connect"],
      ["My Offerings", Package, "/market-connect/my-listings"],
      ["Customer Enquiries", Inbox, "/market-connect/enquiries"],
      ["Discover Challenges", Factory, "/industry-connect/challenges/discover"],
      ["My Submissions", ClipboardList, "/industry-connect/my-proposals"],
      ["Startup Profile", Building2, "/my-profile"],
    ],
  },
  business_organization: {
    title: "Business organization workspace",
    description:
      "Use one organization profile to sell your offerings and discover external providers.",
    accountPath: "/my-profile",
    menu: [
      ["Explore Providers", Search, "/market-connect"],
      ["Manage Offerings", Package, "/market-connect/my-listings"],
      ["Incoming Enquiries", Inbox, "/market-connect/enquiries"],
      ["Sent Enquiries", MailCheck, "/market-connect/my-enquiries"],
      ["Business Profile", Building2, "/my-profile"],
    ],
  },
  industrial_association: {
    title: "Industrial association workspace",
    description:
      "Coordinate member relationships and industrial challenges.",
    accountPath: "/industry-connect/profile",
    menu: [
      ["Association Profile", Building2, "/industry-connect/profile"],
      ["Discover Companies", Search, "/industry-connect/discover"],
      ["Member Companies", Users, "/industry-connect/members"],
      ["Industry Challenges", Factory, "/industry-connect/challenges"],
      ["Review Submissions", ClipboardList, "/industry-connect/proposals"],
    ],
  },
  member_company: {
    title: "Member company workspace",
    description:
      "Manage your company profile, association participation and industry submissions.",
    accountPath: "/my-profile",
    menu: [
      ["Company Profile", Building2, "/my-profile"],
      ["Discover Associations", Search, "/industry-connect/associations"],
      ["Association Invitations", MailCheck, "/industry-connect/my-requests"],
      ["Discover Challenges", Factory, "/industry-connect/challenges/discover"],
      ["My Submissions", ClipboardList, "/industry-connect/my-proposals"],
    ],
  },
};

function ActionCard({
  icon: Icon,
  title,
  description,
  action,
  onClick,
  tone = "blue",
}) {
  const tones = {
    blue: "bg-blue-50 text-blue-700",
    violet: "bg-violet-50 text-violet-700",
    emerald: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      <div className="flex items-start justify-between">
        <span className={`rounded-xl p-3 ${tones[tone] || tones.blue}`}>
          <Icon size={21} />
        </span>
        <ArrowUpRight
          size={18}
          className="text-slate-300 group-hover:text-blue-600"
        />
      </div>
      <h3 className="mt-5 text-base font-extrabold text-slate-900">
        {title}
      </h3>
      <p className="mt-2 flex-1 text-sm leading-6 text-slate-500">
        {description}
      </p>
      <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-blue-700">
        {action}
        <ArrowRight size={15} />
      </span>
    </button>
  );
}

function SectionTitle({ eyebrow, title, description }) {
  return (
    <div className="mb-5">
      {eyebrow && (
        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-blue-700">
          {eyebrow}
        </p>
      )}
      <h2 className="mt-1 text-xl font-extrabold text-slate-950">
        {title}
      </h2>
      {description && (
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
          {description}
        </p>
      )}
    </div>
  );
}

/* CUSTOMER WORKSPACE */

function CustomerWorkspace({ go, fullName }) {
  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-900 p-7 text-white sm:p-9">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-blue-300/10 px-3 py-2 text-xs font-bold text-blue-200">
            <ShoppingBag size={14} />
            CUSTOMER MARKETPLACE
          </span>

          <h2 className="mt-5 text-3xl font-extrabold leading-tight sm:text-4xl">
            Discover the right business solutions.
          </h2>

          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300">
            Explore products and professional services from startups and
            registered organizations. Find providers that match your
            business requirements.
          </p>

          <button
            onClick={() => go("/market-connect")}
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-blue-50"
          >
            Explore marketplace
            <ArrowRight size={16} />
          </button>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <span className="inline-flex rounded-xl bg-blue-50 p-3 text-blue-700">
            <Compass size={22} />
          </span>
          <p className="mt-4 text-sm font-bold text-slate-500">
            Marketplace discovery
          </p>
          <h3 className="mt-1 text-lg font-extrabold text-slate-900">
            Find offerings
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Browse available products and services from registered providers.
          </p>
          <button
            onClick={() => go("/market-connect")}
            className="mt-4 text-sm font-bold text-blue-700"
          >
            Browse marketplace →
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <span className="inline-flex rounded-xl bg-emerald-50 p-3 text-emerald-700">
            <MessageSquare size={22} />
          </span>
          <p className="mt-4 text-sm font-bold text-slate-500">
            Business communication
          </p>
          <h3 className="mt-1 text-lg font-extrabold text-slate-900">
            My enquiries
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Review enquiries sent to providers and continue conversations.
          </p>
          <button
            onClick={() => go("/market-connect/my-enquiries")}
            className="mt-4 text-sm font-bold text-emerald-700"
          >
            View enquiries →
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <span className="inline-flex rounded-xl bg-violet-50 p-3 text-violet-700">
            <Building2 size={22} />
          </span>
          <p className="mt-4 text-sm font-bold text-slate-500">
            Organization information
          </p>
          <h3 className="mt-1 text-lg font-extrabold text-slate-900">
            Customer account
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Maintain your registered customer and organization information.
          </p>
          <button
            onClick={() => go("/account")}
            className="mt-4 text-sm font-bold text-violet-700"
          >
            Manage account →
          </button>
        </div>
      </section>

      <section>
        <SectionTitle
          eyebrow="How Market Connect works"
          title="Your business buying journey"
          description="Discover providers, contact them about specific offerings and manage your conversations."
        />

        <div className="grid gap-4 md:grid-cols-3">
          <ActionCard
            icon={Search}
            title="Discover offerings"
            description="Explore published products and services and inspect provider information."
            action="Browse offerings"
            onClick={() => go("/market-connect")}
          />
          <ActionCard
            icon={MailCheck}
            title="Send an enquiry"
            description="Contact the provider about pricing, specifications or business requirements."
            action="Find a provider"
            onClick={() => go("/market-connect")}
            tone="violet"
          />
          <ActionCard
            icon={Inbox}
            title="Follow conversations"
            description="Review your submitted enquiries and continue discussions with providers."
            action="View enquiries"
            onClick={() => go("/market-connect/my-enquiries")}
            tone="emerald"
          />
        </div>
      </section>

      <section className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
        <div className="flex items-start gap-3">
          <CircleHelp className="mt-0.5 shrink-0 text-blue-700" size={21} />
          <div>
            <h3 className="text-sm font-extrabold text-blue-950">
              Important marketplace information
            </h3>
            <p className="mt-2 text-sm leading-6 text-blue-900/80">
              Sending an enquiry starts a business conversation. It does not
              automatically create a purchase order, payment, contract or
              confirmed transaction.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

/* STARTUP WORKSPACE */

function StartupWorkspace({ go }) {
  return (
    <div className="space-y-8">
      <section className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-7">
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3 py-2 text-xs font-extrabold text-blue-800">
            <Package size={14} /> MARKET CONNECT
          </span>
          <h2 className="mt-5 text-2xl font-extrabold">
            Take your offering to customers.
          </h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Create product and service listings and respond to buyer enquiries.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button onClick={() => go("/market-connect/create")} className="rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white">
              Create an offering
            </button>
            <button onClick={() => go("/market-connect/my-listings")} className="rounded-xl border border-blue-200 bg-white px-4 py-3 text-sm font-bold text-blue-800">
              Manage offerings
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-violet-100 bg-gradient-to-br from-violet-50 to-white p-7">
          <span className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-2 text-xs font-extrabold text-violet-800">
            <Factory size={14} /> INDUSTRIAL CONNECT
          </span>
          <h2 className="mt-5 text-2xl font-extrabold">
            Apply your solution to industry needs.
          </h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Discover published challenges and submit eligible technical solutions.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button onClick={() => go("/industry-connect/challenges/discover")} className="rounded-xl bg-violet-700 px-4 py-3 text-sm font-bold text-white">
              Discover challenges
            </button>
            <button onClick={() => go("/industry-connect/my-proposals")} className="rounded-xl border border-violet-200 bg-white px-4 py-3 text-sm font-bold text-violet-800">
              Track submissions
            </button>
          </div>
        </div>
      </section>

      <section>
        <SectionTitle eyebrow="Startup operations" title="Manage your engagement" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <ActionCard icon={Inbox} title="Customer enquiries" description="Review buyer questions and respond to conversations." action="Open enquiries" onClick={() => go("/market-connect/enquiries")} />
          <ActionCard icon={ClipboardList} title="Challenge submissions" description="Track review status and feedback." action="View submissions" onClick={() => go("/industry-connect/my-proposals")} tone="violet" />
          <ActionCard icon={Building2} title="Startup profile" description="Maintain your organization information." action="Manage profile" onClick={() => go("/my-profile")} tone="emerald" />
        </div>
      </section>
    </div>
  );
}

/* BUSINESS ORGANIZATION WORKSPACE */

function BusinessOrganizationWorkspace({ go }) {
  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-slate-950 p-7 text-white sm:p-9">
        <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-2 text-xs font-bold text-cyan-200">
          <Building2 size={14} /> BUSINESS ORGANIZATION
        </span>
        <h2 className="mt-5 text-3xl font-extrabold sm:text-4xl">
          One organization. Two marketplace capabilities.
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
          Publish your own offerings and discover products and services from external providers under the same organization identity.
        </p>
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-3xl border border-emerald-100 bg-white p-7">
          <Store size={25} className="text-emerald-700" />
          <p className="mt-5 text-xs font-extrabold uppercase text-emerald-700">Seller workspace</p>
          <h3 className="mt-2 text-2xl font-extrabold">Showcase your offerings</h3>
          <p className="mt-3 text-sm leading-7 text-slate-500">
            Manage products and services published by your organization.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={() => go("/market-connect/create")} className="rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white">Add an offering</button>
            <button onClick={() => go("/market-connect/my-listings")} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold">Manage offerings</button>
          </div>
        </div>

        <div className="rounded-3xl border border-blue-100 bg-white p-7">
          <Search size={25} className="text-blue-700" />
          <p className="mt-5 text-xs font-extrabold uppercase text-blue-700">Buyer workspace</p>
          <h3 className="mt-2 text-2xl font-extrabold">Find external providers</h3>
          <p className="mt-3 text-sm leading-7 text-slate-500">
            Explore offerings and contact other providers.
          </p>
          <button onClick={() => go("/market-connect")} className="mt-6 rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white">
            Explore providers
          </button>
        </div>
      </section>

      <section>
        <SectionTitle eyebrow="Relationship management" title="Manage business enquiries" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <ActionCard icon={Inbox} title="Incoming enquiries" description="View buyer enquiries for your organization's offerings." action="Manage incoming" onClick={() => go("/market-connect/enquiries")} />
          <ActionCard icon={MailCheck} title="Sent enquiries" description="Track enquiries your organization has sent." action="View sent enquiries" onClick={() => go("/market-connect/my-enquiries")} tone="emerald" />
          <ActionCard icon={Building2} title="Business profile" description="Maintain your organization information." action="Update profile" onClick={() => go("/my-profile")} tone="violet" />
        </div>
      </section>
    </div>
  );
}

/* ASSOCIATION WORKSPACE */

function AssociationWorkspace({ go }) {
  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-gradient-to-br from-violet-950 via-slate-900 to-slate-950 p-7 text-white sm:p-9">
        <span className="inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/10 px-3 py-2 text-xs font-bold text-violet-200">
          <Factory size={14} /> ASSOCIATION CONTROL CENTRE
        </span>
        <h2 className="mt-5 text-3xl font-extrabold sm:text-4xl">
          Coordinate your industry network.
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
          Maintain your association profile, manage member companies and review industrial challenge submissions.
        </p>
        <button onClick={() => go("/industry-connect/profile")} className="mt-7 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-slate-950">
          Open association profile
        </button>
      </section>

      <section>
        <SectionTitle eyebrow="Association operations" title="Manage the network" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <ActionCard icon={Search} title="Discover companies" description="Find registered organizations." action="Find companies" onClick={() => go("/industry-connect/discover")} />
          <ActionCard icon={Users} title="Member companies" description="Review association membership relationships." action="Manage members" onClick={() => go("/industry-connect/members")} tone="emerald" />
          <ActionCard icon={Factory} title="Industry challenges" description="Manage association-level industrial challenges." action="Manage challenges" onClick={() => go("/industry-connect/challenges")} tone="violet" />
          <ActionCard icon={ClipboardList} title="Review submissions" description="Evaluate startup solutions and provide feedback." action="Review solutions" onClick={() => go("/industry-connect/proposals")} />
          <ActionCard icon={ShieldCheck} title="Association profile" description="Maintain registration and verification information." action="Manage profile" onClick={() => go("/industry-connect/profile")} tone="amber" />
        </div>
      </section>
    </div>
  );
}

/* MEMBER COMPANY WORKSPACE */

function MemberCompanyWorkspace({ go }) {
  return (
    <div className="space-y-8">
      <section className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-7">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-2 text-xs font-extrabold text-emerald-800">
            <Users size={14} /> ASSOCIATION MEMBERSHIP
          </span>
          <h2 className="mt-5 text-2xl font-extrabold">
            Manage your industry network.
          </h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Review invitations and manage your association participation.
          </p>
          <button onClick={() => go("/industry-connect/my-requests")} className="mt-7 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-bold text-white">
            Review invitations
          </button>
        </div>

        <div className="rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-7">
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3 py-2 text-xs font-extrabold text-blue-800">
            <Factory size={14} /> INDUSTRY CHALLENGES
          </span>
          <h2 className="mt-5 text-2xl font-extrabold">
            Contribute solutions to industry needs.
          </h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Discover challenges and submit solutions when eligible.
          </p>
          <button onClick={() => go("/industry-connect/challenges/discover")} className="mt-7 rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white">
            Discover challenges
          </button>
        </div>
      </section>

      <section>
        <SectionTitle eyebrow="Company administration" title="Manage company participation" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <ActionCard icon={Building2} title="Company profile" description="Maintain company information." action="Manage profile" onClick={() => go("/my-profile")} />
          <ActionCard icon={Search} title="Discover associations" description="Find associations and request membership." action="Find associations" onClick={() => go("/industry-connect/associations")} tone="emerald" />
          <ActionCard icon={ClipboardList} title="My submissions" description="Review challenge submission status and feedback." action="Track submissions" onClick={() => go("/industry-connect/my-proposals")} tone="violet" />
        </div>
      </section>
    </div>
  );
}

/* MAIN DASHBOARD */

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);

  const fullName = user?.full_name || "User";
  const role = String(user?.role || "").toLowerCase();
  const config = ROLE_CONFIG[role];

  const formattedRole = role.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

  const menuItems = config
    ? [
        { label: "Overview", icon: LayoutDashboard, path: "/dashboard" },
        ...config.menu.map(([label, icon, path]) => ({ label, icon, path })),
      ]
    : [];

  const go = (path) => navigate(path);

  const openAccount = () => {
    setProfileOpen(false);
    navigate(config?.accountPath || "/dashboard");
  };

  const handleLogout = () => {
    setProfileOpen(false);
    logout();
  };

  if (!config) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 px-5">
        <section className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <Network size={28} className="mx-auto text-blue-700" />
          <h1 className="mt-5 text-2xl font-extrabold">Workspace unavailable</h1>
          <p className="mt-3 text-sm text-slate-600">
            This account does not have one of the five supported workspaces.
          </p>
          <button onClick={handleLogout} className="mt-6 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white">
            Sign out
          </button>
        </section>
      </main>
    );
  }

  const workspace = {
    customer: <CustomerWorkspace go={go} fullName={fullName} />,
    startup: <StartupWorkspace go={go} />,
    business_organization: <BusinessOrganizationWorkspace go={go} />,
    industrial_association: <AssociationWorkspace go={go} />,
    member_company: <MemberCompanyWorkspace go={go} />,
  }[role];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      <aside className="hidden w-72 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
          <div className="rounded-xl bg-blue-600 p-2.5 text-white">
            <Network size={23} />
          </div>
          <div>
            <h1 className="text-lg font-extrabold">
              Startup<span className="text-blue-600">Connect</span>
            </h1>
            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
              Market & Industry Connect
            </p>
          </div>
        </div>

        <div className="px-4 py-7">
          <p className="mb-4 px-3 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
            {formattedRole} workspace
          </p>
          <nav className="space-y-1" aria-label="Workspace navigation">
            {menuItems.map(({ label, icon: Icon, path }) => {
              const active =
                location.pathname === path ||
                (path !== "/dashboard" && location.pathname.startsWith(`${path}/`));

              return (
                <button
                  key={label}
                  onClick={() => go(path)}
                  aria-current={active ? "page" : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${
                    active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon size={18} />
                  {label}
                  {active && <span className="ml-auto h-2 w-2 rounded-full bg-blue-600" />}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-100 p-4">
          <button
            onClick={openAccount}
            className="mb-3 flex w-full items-center gap-3 rounded-xl bg-slate-50 p-3 text-left transition hover:bg-blue-50"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
              {fullName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{fullName}</p>
              <p className="truncate text-xs text-slate-500">{formattedRole}</p>
            </div>
          </button>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="relative z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
              Startup Connect / Workspace
            </p>
            <h2 className="mt-1 text-lg font-extrabold">{config.title}</h2>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((open) => !open)}
              aria-expanded={profileOpen}
              aria-haspopup="true"
              className="flex items-center gap-3 rounded-xl border border-transparent px-3 py-2 transition hover:border-slate-200 hover:bg-slate-50"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                {fullName.charAt(0).toUpperCase()}
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-sm font-bold">{fullName}</p>
                <p className="text-xs text-slate-500">{formattedRole}</p>
              </div>
              <ChevronDown size={17} className={`text-slate-500 transition ${profileOpen ? "rotate-180" : ""}`} />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-full mt-3 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                <div className="border-b border-slate-100 bg-slate-50 px-4 py-4">
                  <p className="truncate text-sm font-bold">{fullName}</p>
                  <p className="mt-1 text-xs text-slate-500">{formattedRole}</p>
                </div>
                <button onClick={openAccount} className="flex w-full items-center gap-3 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-blue-50">
                  <UserRound size={18} /> My profile
                </button>
                <button onClick={() => { setProfileOpen(false); go("/dashboard"); }} className="flex w-full items-center gap-3 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-blue-50">
                  <LayoutDashboard size={18} /> Workspace overview
                </button>
                <div className="border-t border-slate-100" />
                <button onClick={handleLogout} className="flex w-full items-center gap-3 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50">
                  <LogOut size={18} /> Sign out
                </button>
              </div>
            )}
          </div>
        </header>

        <nav
          aria-label="Mobile workspace navigation"
          className="flex gap-2 overflow-x-auto border-b border-slate-200 bg-white px-4 py-3 lg:hidden"
        >
          {menuItems.map(({ label, icon: Icon, path }) => (
            <button
              key={label}
              onClick={() => go(path)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold ${
                location.pathname === path
                  ? "bg-blue-50 text-blue-700"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </nav>

        <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
          <section className="mb-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-blue-700">
              Welcome back
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              {fullName}
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-500">
              {config.description}
            </p>
          </section>

          {workspace}

          <footer className="mt-12 border-t border-slate-200 py-6 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} Startup Connect AI. Market Connect & Industrial Association Connect.
          </footer>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
