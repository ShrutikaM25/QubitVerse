export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type { CircuitDefinition, GateOperation, GateType } from "./circuit";
import type { CircuitDefinition } from "./circuit";

export const TOKEN_KEY = "ql_token";

export interface Amplitude {
  real: number;
  imag: number;
}

export interface BlochVector {
  qubit: number;
  x: number;
  y: number;
  z: number;
}

export interface SimulateResult {
  counts: Record<string, number>;
  probabilities: Record<string, number>;
  statevector?: Amplitude[] | null;
  bloch: BlochVector[];
  qiskit_code: string;
  num_qubits: number;
}

export interface ModuleSummary {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  lesson_count: number;
}

export interface LessonSummary {
  id: string;
  title: string;
  summary: string;
}

export interface Lesson extends LessonSummary {
  content: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: string;
  simulation_count: number;
}

export interface SavedCircuit {
  id: number;
  name: string;
  circuit: CircuitDefinition;
  created_at: string;
  updated_at: string;
}

export interface ProgressSummary {
  user: AuthUser;
  lessons_completed: number;
  modules: { id: string; title: string; completed: number; total: number; pct: number; lesson_ids: string[] }[];
  quizzes: { quiz_id: string; score: number; total: number; passed: boolean; submitted_at: string }[];
}

export interface QuizQuestion {
  id: string;
  type: "mcq" | "circuit";
  prompt: string;
  options?: string[];
}

export interface Quiz {
  id: string;
  module_id: string;
  title: string;
  pass_score: number;
  questions: QuizQuestion[];
}

function authHeader(): HeadersInit {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem(TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function readError(res: Response, fallback: string) {
  const err = await res.json().catch(() => ({ detail: fallback }));
  const detail = err.detail;
  if (typeof detail === "string") return detail;
  return fallback;
}

export async function fetchModules(): Promise<ModuleSummary[]> {
  const res = await fetch(`${API_BASE}/api/modules`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load modules");
  return res.json();
}

export async function fetchModule(id: string) {
  const res = await fetch(`${API_BASE}/api/modules/${id}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Module not found");
  return res.json();
}

export async function fetchLesson(moduleId: string, lessonId: string): Promise<Lesson> {
  const res = await fetch(`${API_BASE}/api/modules/${moduleId}/lessons/${lessonId}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Lesson not found");
  return res.json();
}

export async function simulateCircuit(
  circuit: CircuitDefinition,
  shots = 1024,
): Promise<SimulateResult> {
  const res = await fetch(`${API_BASE}/api/simulate`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify({ circuit, shots, backend: "qiskit", return_statevector: true }),
  });
  if (!res.ok) throw new Error(await readError(res, "Simulation failed"));
  return res.json();
}

export async function parseCircuitCode(code: string): Promise<{ circuit: CircuitDefinition; qiskit_code: string }> {
  const res = await fetch(`${API_BASE}/api/circuit/parse`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
  });
  if (!res.ok) throw new Error(await readError(res, "Could not parse code"));
  return res.json();
}

export async function tutorChat(
  messages: ChatMessage[],
  context: Record<string, unknown> = {},
): Promise<{ reply: string; suggestions: string[] }> {
  const res = await fetch(`${API_BASE}/api/tutor/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, context }),
  });
  if (!res.ok) throw new Error("Tutor unavailable");
  return res.json();
}

export async function registerUser(email: string, name: string, password: string) {
  const res = await fetch(`${API_BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, name, password }),
  });
  if (!res.ok) throw new Error(await readError(res, "Registration failed"));
  return res.json() as Promise<{ token: string; user: AuthUser }>;
}

export async function loginUser(email: string, password: string) {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(await readError(res, "Login failed"));
  return res.json() as Promise<{ token: string; user: AuthUser }>;
}

export async function fetchMe(): Promise<AuthUser> {
  const res = await fetch(`${API_BASE}/api/auth/me`, { headers: { ...authHeader() } });
  if (!res.ok) throw new Error("Not signed in");
  return res.json();
}

export async function fetchProgress(): Promise<ProgressSummary> {
  const res = await fetch(`${API_BASE}/api/progress`, { headers: { ...authHeader() }, cache: "no-store" });
  if (!res.ok) throw new Error("Could not load progress");
  return res.json();
}

export async function markLessonComplete(moduleId: string, lessonId: string, completed = true) {
  const res = await fetch(`${API_BASE}/api/progress/lessons`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify({ module_id: moduleId, lesson_id: lessonId, completed }),
  });
  if (!res.ok) throw new Error(await readError(res, "Could not save progress"));
  return res.json();
}

export async function listCircuits(): Promise<SavedCircuit[]> {
  const res = await fetch(`${API_BASE}/api/circuits`, { headers: { ...authHeader() } });
  if (!res.ok) throw new Error("Could not load circuits");
  return res.json();
}

export async function saveCircuit(name: string, circuit: CircuitDefinition): Promise<SavedCircuit> {
  const res = await fetch(`${API_BASE}/api/circuits`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify({ name, circuit }),
  });
  if (!res.ok) throw new Error(await readError(res, "Could not save circuit"));
  return res.json();
}

export async function deleteCircuit(id: number) {
  const res = await fetch(`${API_BASE}/api/circuits/${id}`, {
    method: "DELETE",
    headers: { ...authHeader() },
  });
  if (!res.ok) throw new Error("Could not delete circuit");
}

export async function fetchQuiz(quizId: string): Promise<Quiz> {
  const res = await fetch(`${API_BASE}/api/quizzes/${quizId}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Quiz not found");
  return res.json();
}

export async function gradeQuiz(
  quizId: string,
  answers: Record<string, number>,
  circuits: Record<string, CircuitDefinition>,
) {
  const res = await fetch(`${API_BASE}/api/quizzes/${quizId}/grade`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeader() },
    body: JSON.stringify({ answers, circuits }),
  });
  if (!res.ok) throw new Error(await readError(res, "Could not grade quiz"));
  return res.json() as Promise<{
    score: number;
    correct: number;
    total: number;
    passed: boolean;
    results: { id: string; type: string; correct: boolean; message?: string; correct_index?: number }[];
  }>;
}
