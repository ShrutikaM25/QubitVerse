# QuantumLearn

AI-powered interactive platform for learning quantum computing — structured lessons, visual circuit design, Qiskit simulation, and intelligent tutoring.

## Architecture

```
quantum-learn/
├── docs/ANALYSIS_PLAN.md   # Detailed analysis, delivery table, roadmap
├── frontend/               # Next.js 16 + TypeScript + Tailwind
└── backend/                # FastAPI + Qiskit Aer
```

See [docs/ANALYSIS_PLAN.md](docs/ANALYSIS_PLAN.md) for the full delivery table, phased roadmap, and system design.

## Quick Start

### 1. Backend (Python)

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

Optional: set `OPENAI_API_KEY` in `.env` for full AI tutor responses.

### 2. Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:3000

## MVP Features (Phase 0–1)

- Landing page, dashboard, navigation shell
- 2 learning modules with 10 lessons (fundamentals + gates)
- Interactive circuit lab with gate palette and templates
- Qiskit Aer simulation with probability visualization
- AI tutor chat (keyword fallback + OpenAI when configured)
- Auto-generated Qiskit code export

## Next Steps (Phase 2+)

- User authentication and progress persistence
- Code editor with bi-directional sync
- Bloch sphere visualization
- PennyLane and Cirq adapters
- Assessment engine and instructor dashboard

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Backend | FastAPI, Pydantic |
| Simulation | Qiskit, Qiskit Aer |
| AI | OpenAI API (optional) |
