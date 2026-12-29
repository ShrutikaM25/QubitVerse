import { Navbar } from "@/components/Navbar";
import { TutorChat } from "@/components/TutorChat";

export default function TutorPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold text-white">AI Tutor</h1>
        <p className="mt-2 text-slate-400">
          Ask questions about quantum concepts, get circuit help, and receive personalized guidance.
        </p>
        <div className="mt-6">
          <TutorChat context={{ page: "tutor", module: "general" }} />
        </div>
      </main>
    </div>
  );
}
