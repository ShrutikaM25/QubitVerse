from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.db import Base, engine
from app.models import orm  # noqa: F401
from app.routers import auth, circuits, modules, progress, quizzes, simulate, tutor


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="QuantumLearn API",
    description="Simulation, learning content, and AI tutoring for quantum computing",
    version="0.2.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(modules.router, prefix="/api")
app.include_router(simulate.router, prefix="/api")
app.include_router(tutor.router, prefix="/api")
app.include_router(circuits.router, prefix="/api")
app.include_router(progress.router, prefix="/api")
app.include_router(quizzes.router, prefix="/api")


@app.get("/health")
def health():
    return {"status": "ok", "service": "quantum-learn-api"}
