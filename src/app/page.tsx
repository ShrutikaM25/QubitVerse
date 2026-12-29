import Link from "next/link";
import { Navbar } from "@/components/Navbar";

const features = [
  {
    title: "Structured Learning",
    description: "Guided modules from qubit basics to quantum algorithms with quizzes and exercises.",
    href: "/learn",
  },
  {
    title: "Circuit Lab",
    description: "Build circuits visually with drag-and-drop gates and run Qiskit Aer simulations instantly.",
    href: "/lab",
  },
  {
    title: "AI Tutor",
    description: "Get real-time explanations, debugging help, and personalized learning recommendations.",
    href: "/tutor",
  },
  {
    title: "Visual Analytics",
    description: "See measurement probabilities, generated Qiskit code, and circuit execution results.",
    href: "/lab",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#060912] text-white">
      <Navbar />
      <main>
        <section className="relative overflow-hidden px-4 py-20 sm:px-6">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(124,58,237,0.25),transparent_55%)]" />
          <div className="relative mx-auto max-w-5xl text-center">
            <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-violet-300">
              AI-Powered Quantum Education
            </p>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
              Learn, Design & Simulate
              <span className="block bg-gradient-to-r from-violet-400 to-cyan-300 bg-clip-text text-transparent">
                Quantum Algorithms
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
              An interactive platform combining structured lessons, visual circuit design,
              multi-backend simulation, and intelligent AI tutoring — built for students,
              researchers, and instructors.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/learn"
                className="rounded-xl bg-violet-600 px-6 py-3 font-medium text-white transition hover:bg-violet-500"
              >
                Start Learning
              </Link>
              <Link
                href="/lab"
                className="rounded-xl border border-slate-700 px-6 py-3 font-medium text-slate-200 transition hover:border-slate-500"
              >
                Open Circuit Lab
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-20 sm:grid-cols-2 sm:px-6">
          {features.map((feature) => (
            <Link
              key={feature.title}
              href={feature.href}
              className="group rounded-2xl border border-slate-800 bg-slate-900/40 p-6 transition hover:border-violet-500/50 hover:bg-slate-900/70"
            >
              <h2 className="text-lg font-semibold text-white group-hover:text-violet-300">
                {feature.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{feature.description}</p>
            </Link>
          ))}
        </section>
      </main>
    </div>
  );
}
