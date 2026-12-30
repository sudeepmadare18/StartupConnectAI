
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  Factory,
  Handshake,
  Lightbulb,
  Menu,
  Network,
  Package,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

const modules = [
  {
    number: "03",
    title: "Market Connect",
    description:
      "Bring your products and services into the spotlight. Discover buyers, receive business enquiries and present your solutions to industry challenges.",
    icon: Package,
    features: [
      "Product discovery",
      "Business enquiries",
      "Provider discovery",
    ],
    accent: "blue",
  },
  {
    number: "04",
    title: "Industrial Association Connect",
    description:
      "Connect with industrial associations, explore real industry challenges and submit practical solutions.",
    icon: Factory,
    features: [
      "Industrial associations",
      "Real-world challenges",
      "Startup submissions",
    ],
    accent: "violet",
  },
];

const benefits = [
  {
    icon: Network,
    title: "Connected ecosystem",
    description:
      "Bring startups, buyers, member companies and industrial associations into one connected business environment.",
  },
  {
    icon: ShieldCheck,
    title: "Trusted connections",
    description:
      "Build trusted connections through organization profiles and clear, permission-controlled workflows.",
  },
  {
    icon: TrendingUp,
    title: "Provider discovery",
    description:
      "Discover marketplace offerings and industry challenges relevant to your organization.",
  },
  {
    icon: Zap,
    title: "Simplified collaboration",
    description:
      "Manage buyer enquiries, provider responses and challenge submissions through structured workflows.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create your profile",
    description: "Register and introduce your startup or organization.",
  },
  {
    number: "02",
    title: "Explore opportunities",
    description:
      "Discover products, services and published industry challenges.",
  },
  {
    number: "03",
    title: "Connect and collaborate",
    description:
      "Submit buyer enquiries, exchange messages and share technical solutions.",
  },
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="min-h-screen overflow-hidden bg-white text-slate-900">
      {/* NAVIGATION */}
      <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
        <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
          <a
            href="#home"
            onClick={closeMenu}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
              <Network size={22} />
            </div>

            <div>
              <div className="text-lg font-extrabold tracking-tight text-slate-900">
                Startup<span className="text-blue-600">Connect</span>
              </div>

              <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                AI Business Ecosystem
              </div>
            </div>
          </a>

          <div className="hidden items-center gap-8 lg:flex">
            <a
              href="#home"
              className="text-sm font-semibold text-blue-600"
            >
              Home
            </a>

            <a
              href="#modules"
              className="text-sm font-medium text-slate-600 transition hover:text-blue-600"
            >
              Our Modules
            </a>

            <a
              href="#how-it-works"
              className="text-sm font-medium text-slate-600 transition hover:text-blue-600"
            >
              How It Works
            </a>

            <a
              href="#about"
              className="text-sm font-medium text-slate-600 transition hover:text-blue-600"
            >
              About
            </a>
          </div>

          {/* DESKTOP AUTH BUTTONS */}
          <div className="hidden items-center gap-3 lg:flex">
            <a
              href="/login"
              className="rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Log in
            </a>

            <a
              href="/register"
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
            >
              Get started
              <ArrowUpRight size={16} />
            </a>
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </nav>

        {/* MOBILE NAVIGATION */}
        {menuOpen && (
          <div className="border-t border-slate-200 bg-white px-5 py-5 lg:hidden">
            {[
              ["Home", "#home"],
              ["Our Modules", "#modules"],
              ["How It Works", "#how-it-works"],
              ["About", "#about"],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                onClick={closeMenu}
                className="block border-b border-slate-100 py-3 text-sm font-semibold text-slate-700"
              >
                {label}
              </a>
            ))}

            <a
              href="/login"
              onClick={closeMenu}
              className="mt-4 block w-full rounded-xl border border-slate-200 py-3 text-center font-semibold text-slate-700"
            >
              Log in
            </a>

            <a
              href="/register"
              onClick={closeMenu}
              className="mt-3 block w-full rounded-xl bg-blue-600 py-3 text-center font-semibold text-white"
            >
              Get started
            </a>
          </div>
        )}
      </header>

      {/* HERO */}
      <main>
        <section id="home" className="relative isolate overflow-hidden">
          <div className="absolute -right-40 -top-32 -z-10 h-[550px] w-[550px] rounded-full bg-blue-100/70 blur-3xl" />

          <div className="absolute -left-40 top-72 -z-10 h-96 w-96 rounded-full bg-violet-100/50 blur-3xl" />

          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-28">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              transition={{ duration: 0.7 }}
            >
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-700">
                <Sparkles size={15} />
                A connected startup ecosystem
              </div>

              <h1 className="max-w-3xl text-5xl font-extrabold leading-[1.12] tracking-tight text-slate-950 sm:text-6xl lg:text-[68px]">
                Where ideas meet
                <span className="block text-blue-600">
                  opportunities.
                </span>
              </h1>

              <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">
                A connected platform where startups and organizations showcase offerings, buyers contact providers and industrial associations publish challenges for solution providers.
              </p>

              <div className="mt-9 flex flex-wrap gap-4">
                <a
                  href="#modules"
                  className="group flex items-center gap-3 rounded-xl bg-blue-600 px-6 py-4 text-sm font-bold text-white shadow-xl shadow-blue-600/20 transition hover:-translate-y-1 hover:bg-blue-700"
                >
                  Explore the platform
                  <ArrowRight
                    size={18}
                    className="transition group-hover:translate-x-1"
                  />
                </a>

                <a
                  href="#how-it-works"
                  className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-4 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-600"
                >
                  Discover how it works
                </a>
              </div>

              <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-slate-200 pt-7">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                  <CheckCircle2 size={18} className="text-blue-600" />
                  One connected ecosystem
                </div>

                <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                  <CheckCircle2 size={18} className="text-blue-600" />
                  Built for real workflows
                </div>
              </div>
            </motion.div>

            {/* HERO VISUAL */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, x: 20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.15 }}
              className="relative mx-auto w-full max-w-xl"
            >
              <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-blue-100 to-violet-100 opacity-80 blur-2xl" />

              <div className="relative rounded-[2rem] border border-slate-200 bg-white p-5 shadow-2xl shadow-blue-900/10 sm:p-7">
                <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Platform ecosystem
                    </p>

                    <h3 className="mt-1 text-xl font-bold text-slate-900">
                      Connect & grow
                    </h3>
                  </div>

                  <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                    <Network size={23} />
                  </div>
                </div>

                <div className="relative my-8 grid grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-blue-600 p-5 text-white">
                    <Package size={25} />

                    <h4 className="mt-5 font-bold">
                      Market Connect
                    </h4>

                    <p className="mt-2 text-xs leading-5 text-blue-100">
                      Products, services and enquiries
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-900 p-5 text-white">
                    <Factory size={25} />

                    <h4 className="mt-5 font-bold">
                      Industrial Association Connect
                    </h4>

                    <p className="mt-2 text-xs leading-5 text-slate-300">
                      Associations and industry challenges
                    </p>
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl bg-slate-50 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-800">
                      Your ecosystem
                    </span>

                    <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      Connected
                    </span>
                  </div>

                  {[
                    {
                      icon: Users,
                      label: "Startups & organizations",
                      color: "text-blue-600",
                      bg: "bg-blue-100",
                    },
                    {
                      icon: Lightbulb,
                      label: "Ideas & solutions",
                      color: "text-violet-600",
                      bg: "bg-violet-100",
                    },
                    {
                      icon: Handshake,
                      label: "Business enquiries",
                      color: "text-emerald-600",
                      bg: "bg-emerald-100",
                    },
                  ].map((item) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={item.label}
                        className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-3"
                      >
                        <div
                          className={`rounded-lg p-2 ${item.bg} ${item.color}`}
                        >
                          <Icon size={18} />
                        </div>

                        <span className="text-sm font-semibold text-slate-700">
                          {item.label}
                        </span>

                        <ChevronRight
                          className="ml-auto text-slate-400"
                          size={17}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="absolute -left-5 top-20 hidden items-center gap-3 rounded-xl border border-slate-100 bg-white p-3 shadow-xl sm:flex">
                <div className="rounded-lg bg-emerald-100 p-2 text-emerald-600">
                  <TrendingUp size={19} />
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-900">
                    Growth focused
                  </p>

                  <p className="text-[10px] text-slate-500">
                    Built for opportunities
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* MODULES */}
        <section id="modules" className="bg-slate-50 py-24">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              transition={{ duration: 0.6 }}
              className="mx-auto max-w-2xl text-center"
            >
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-600">
                Our platform
              </span>

              <h2 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">
                Two pathways.
                <span className="text-blue-600">
                  {" "}One ecosystem.
                </span>
              </h2>

              <p className="mt-5 leading-7 text-slate-600">
                Discover the tools that help startups reach markets and
                collaborate with real industries.
              </p>
            </motion.div>

            <div className="mt-14 grid gap-7 lg:grid-cols-2">
              {modules.map((module, index) => {
                const Icon = module.icon;
                const blue = module.accent === "blue";

                return (
                  <motion.article
                    key={module.number}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.6,
                      delay: index * 0.15,
                    }}
                    whileHover={{ y: -6 }}
                    className="group rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition-shadow hover:shadow-xl hover:shadow-blue-900/5 sm:p-10"
                  >
                    <div className="flex items-start justify-between">
                      <div
                        className={`rounded-2xl p-4 ${
                          blue
                            ? "bg-blue-100 text-blue-700"
                            : "bg-violet-100 text-violet-700"
                        }`}
                      >
                        <Icon size={29} />
                      </div>

                      <span className="text-4xl font-black text-slate-100">
                        {module.number}
                      </span>
                    </div>

                    <h3 className="mt-8 text-2xl font-extrabold text-slate-900">
                      {module.title}
                    </h3>

                    <p className="mt-4 leading-7 text-slate-600">
                      {module.description}
                    </p>

                    <div className="mt-7 space-y-3">
                      {module.features.map((feature) => (
                        <div
                          key={feature}
                          className="flex items-center gap-3 text-sm font-semibold text-slate-700"
                        >
                          <CheckCircle2
                            size={17}
                            className={
                              blue
                                ? "text-blue-600"
                                : "text-violet-600"
                            }
                          />
                          {feature}
                        </div>
                      ))}
                    </div>

                    <a
                      href="#how-it-works"
                      className={`mt-9 inline-flex items-center gap-2 text-sm font-bold ${
                        blue ? "text-blue-600" : "text-violet-600"
                      }`}
                    >
                      Explore module

                      <ArrowUpRight
                        size={18}
                        className="transition group-hover:translate-x-1 group-hover:-translate-y-1"
                      />
                    </a>
                  </motion.article>
                );
              })}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="py-24">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="grid items-center gap-14 lg:grid-cols-2">
              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                transition={{ duration: 0.6 }}
              >
                <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-600">
                  Simple by design
                </span>

                <h2 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-5xl">
                  From a great idea
                  <span className="text-blue-600">
                    {" "}to real impact.
                  </span>
                </h2>

                <p className="mt-6 leading-8 text-slate-600">
                  A structured journey that helps organizations discover
                  relevant marketplace offerings and industry challenges, then manage enquiries and solution submissions.
                </p>

                <a
                  href="#modules"
                  className="mt-8 inline-flex items-center gap-2 font-bold text-blue-600"
                >
                  Explore platform features
                  <ArrowRight size={18} />
                </a>
              </motion.div>

              <div className="space-y-5">
                {steps.map((step, index) => (
                  <motion.div
                    key={step.number}
                    initial={{ opacity: 0, x: 25 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.5,
                      delay: index * 0.15,
                    }}
                    className="flex gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-sm font-extrabold text-white">
                      {step.number}
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        {step.title}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {step.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* BENEFITS */}
        <section id="about" className="bg-slate-950 py-24 text-white">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="max-w-2xl">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-400">
                Why Startup Connect AI
              </span>

              <h2 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
                More than connections.
                <span className="block text-blue-400">
                  A platform for progress.
                </span>
              </h2>

              <p className="mt-5 leading-7 text-slate-400">
                We bring the different parts of the startup and industrial
                ecosystem together through a structured digital platform.
              </p>
            </div>

            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {benefits.map((benefit, index) => {
                const Icon = benefit.icon;

                return (
                  <motion.div
                    key={benefit.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.5,
                      delay: index * 0.1,
                    }}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition hover:border-blue-400/40 hover:bg-white/[0.07]"
                  >
                    <div className="inline-flex rounded-xl bg-blue-500/15 p-3 text-blue-400">
                      <Icon size={23} />
                    </div>

                    <h3 className="mt-6 font-bold">
                      {benefit.title}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-slate-400">
                      {benefit.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-5 py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-blue-600 px-7 py-16 text-center text-white sm:px-12"
          >
            <div className="absolute -right-20 -top-40 h-96 w-96 rounded-full border-[50px] border-white/5" />

            <div className="absolute -bottom-48 -left-20 h-96 w-96 rounded-full border-[50px] border-white/5" />

            <div className="relative">
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-100">
                Start connecting today
              </span>

              <h2 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">
                Your next opportunity starts with a connection.
              </h2>

              <p className="mx-auto mt-5 max-w-xl leading-7 text-blue-100">
                Discover a connected ecosystem where startups and industries
                can discover offerings, send enquiries and participate in industry challenges.
              </p>

              {/* WORKING REGISTER BUTTON */}
              <a
                href="/register"
                className="mt-9 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 text-sm font-extrabold text-blue-700 shadow-xl transition hover:-translate-y-1 hover:bg-blue-50"
              >
                Join the ecosystem
                <ArrowRight size={18} />
              </a>
            </div>
          </motion.div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div className="sm:col-span-2">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-600 p-2.5 text-white">
                <Network size={21} />
              </div>

              <span className="text-lg font-extrabold">
                Startup<span className="text-blue-600">Connect</span>
              </span>
            </div>

            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-500">
              Connecting startups, business organizations and industrial
              associations through a collaborative digital ecosystem.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-slate-900">
              Platform
            </h4>

            <div className="mt-5 space-y-3 text-sm text-slate-500">
              <a
                href="#modules"
                className="block hover:text-blue-600"
              >
                Market Connect
              </a>

              <a
                href="#modules"
                className="block hover:text-blue-600"
              >
                Industrial Association Connect
              </a>

              <a
                href="#how-it-works"
                className="block hover:text-blue-600"
              >
                How it works
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-slate-900">
              Discover
            </h4>

            <div className="mt-5 space-y-3 text-sm text-slate-500">
              <a
                href="#about"
                className="block hover:text-blue-600"
              >
                About us
              </a>

              <a
                href="#home"
                className="block hover:text-blue-600"
              >
                Back to top
              </a>

              <a
                href="/login"
                className="block hover:text-blue-600"
              >
                Log in
              </a>

              <a
                href="/register"
                className="block hover:text-blue-600"
              >
                Create account
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 px-5 py-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} Startup Connect AI. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export default App;
