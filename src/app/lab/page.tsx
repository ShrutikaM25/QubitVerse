import { Navbar } from "@/components/Navbar";
import { CircuitLab } from "@/components/CircuitLab";

export default function LabPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-white">Circuit Lab</h1>
          <p className="mt-2 text-slate-400">
            Design circuits visually, edit Qiskit in the Monaco editor, import code back to the canvas, and inspect Bloch spheres.
          </p>
        </div>
        <CircuitLab />
      </main>
    </div>
  );
}
