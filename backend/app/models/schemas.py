from typing import Any, Literal

from pydantic import BaseModel, Field


GateType = Literal[
    "h", "x", "y", "z", "s", "t", "sdg", "tdg",
    "rx", "ry", "rz", "cx", "cz", "measure", "barrier",
]

Framework = Literal["qiskit", "pennylane", "cirq"]


class GateOperation(BaseModel):
    gate: GateType
    qubits: list[int] = Field(..., min_length=1)
    params: list[float] = Field(default_factory=list)


class CircuitDefinition(BaseModel):
    num_qubits: int = Field(..., ge=1, le=16)
    num_classical: int = Field(default=0, ge=0)
    operations: list[GateOperation] = Field(default_factory=list)


class Amplitude(BaseModel):
    real: float
    imag: float


class BlochVector(BaseModel):
    qubit: int
    x: float
    y: float
    z: float


class SimulateRequest(BaseModel):
    circuit: CircuitDefinition
    shots: int = Field(default=1024, ge=1, le=100_000)
    backend: Framework = "qiskit"
    return_statevector: bool = False


class SimulateResponse(BaseModel):
    counts: dict[str, int]
    probabilities: dict[str, float]
    statevector: list[Amplitude] | None = None
    bloch: list[BlochVector] = Field(default_factory=list)
    qiskit_code: str
    num_qubits: int


class ParseCodeRequest(BaseModel):
    code: str


class TutorMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class TutorChatRequest(BaseModel):
    messages: list[TutorMessage]
    context: dict[str, Any] = Field(default_factory=dict)


class TutorChatResponse(BaseModel):
    reply: str
    suggestions: list[str] = Field(default_factory=list)


class RegisterRequest(BaseModel):
    email: str
    name: str
    password: str = Field(..., min_length=6)


class LoginRequest(BaseModel):
    email: str
    password: str


class UserOut(BaseModel):
    id: int
    email: str
    name: str
    role: str
    simulation_count: int


class AuthResponse(BaseModel):
    token: str
    user: UserOut


class SaveCircuitRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    circuit: CircuitDefinition


class SavedCircuitOut(BaseModel):
    id: int
    name: str
    circuit: CircuitDefinition
    created_at: str
    updated_at: str


class ProgressUpdate(BaseModel):
    module_id: str
    lesson_id: str
    completed: bool = True


class QuizGradeRequest(BaseModel):
    answers: dict[str, Any] = Field(default_factory=dict)
    circuits: dict[str, CircuitDefinition] = Field(default_factory=dict)
