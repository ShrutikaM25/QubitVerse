"use client";

import type { BlochVector } from "@/lib/api";

interface Props {
  vectors: BlochVector[];
}

function project(x: number, y: number, z: number, r: number) {
  const yaw = Math.PI / 5;
  const pitch = 0.45;
  const x1 = x * Math.cos(yaw) - y * Math.sin(yaw);
  const y1 = x * Math.sin(yaw) + y * Math.cos(yaw);
  const y2 = y1 * Math.cos(pitch) + z * Math.sin(pitch);
  const z2 = -y1 * Math.sin(pitch) + z * Math.cos(pitch);
  return { sx: r * x1, sy: -r * z2, depth: y2 };
}

function Sphere({ vector, label }: { vector: BlochVector; label: string }) {
  const r = 54;
  const cx = 80;
  const cy = 78;
  const equator = Array.from({ length: 33 }, (_, i) => {
    const t = (i / 32) * Math.PI * 2;
    return project(Math.cos(t), Math.sin(t), 0, r);
  });
  const meridian = Array.from({ length: 33 }, (_, i) => {
    const t = (i / 32) * Math.PI * 2;
    return project(Math.sin(t), 0, Math.cos(t), r);
  });
  const tip = project(vector.x, vector.y, vector.z, r);
  const xAxis = project(1.15, 0, 0, r);
  const yAxis = project(0, 1.15, 0, r);
  const zAxis = project(0, 0, 1.15, r);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#070b14] p-3">
      <p className="mb-1 text-center text-xs font-medium text-slate-300">{label}</p>
      <svg viewBox="0 0 160 160" className="h-40 w-full">
        <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.92} fill="#0f172a" stroke="#475569" strokeWidth="1.2" />
        <polyline
          fill="none"
          stroke="#334155"
          strokeWidth="0.8"
          points={equator.map((p) => `${cx + p.sx},${cy + p.sy}`).join(" ")}
        />
        <polyline
          fill="none"
          stroke="#334155"
          strokeWidth="0.8"
          points={meridian.map((p) => `${cx + p.sx},${cy + p.sy}`).join(" ")}
        />
        <line x1={cx} y1={cy} x2={cx + xAxis.sx} y2={cy + xAxis.sy} stroke="#64748b" strokeWidth="1" />
        <line x1={cx} y1={cy} x2={cx + yAxis.sx} y2={cy + yAxis.sy} stroke="#64748b" strokeWidth="1" />
        <line x1={cx} y1={cy} x2={cx + zAxis.sx} y2={cy + zAxis.sy} stroke="#64748b" strokeWidth="1" />
        <text x={cx + xAxis.sx + 4} y={cy + xAxis.sy} fill="#94a3b8" fontSize="9">
          x
        </text>
        <text x={cx + yAxis.sx + 4} y={cy + yAxis.sy} fill="#94a3b8" fontSize="9">
          y
        </text>
        <text x={cx + zAxis.sx - 4} y={cy + zAxis.sy - 4} fill="#94a3b8" fontSize="9">
          z
        </text>
        <line
          x1={cx}
          y1={cy}
          x2={cx + tip.sx}
          y2={cy + tip.sy}
          stroke="#22d3ee"
          strokeWidth="2.4"
          markerEnd={`url(#arrow-${vector.qubit})`}
        />
        <circle cx={cx + tip.sx} cy={cy + tip.sy} r="3.2" fill="#a78bfa" />
        <defs>
          <marker id={`arrow-${vector.qubit}`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 z" fill="#22d3ee" />
          </marker>
        </defs>
      </svg>
      <p className="text-center font-mono text-[10px] text-slate-500">
        ({vector.x.toFixed(2)}, {vector.y.toFixed(2)}, {vector.z.toFixed(2)})
      </p>
    </div>
  );
}

export function BlochSpherePanel({ vectors }: Props) {
  if (!vectors.length) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-slate-700 text-sm text-slate-500">
        Run a simulation to see Bloch vectors
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-slate-300">Bloch spheres</h3>
      <div className="grid gap-2">
        {vectors.map((v) => (
          <Sphere key={vectorKey(v)} vector={v} label={`q${v.qubit}`} />
        ))}
      </div>
    </div>
  );
}

function vectorKey(v: BlochVector) {
  return `${v.qubit}`;
}
