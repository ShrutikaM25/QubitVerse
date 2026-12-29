from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.auth import get_optional_user
from app.db import get_db
from app.models.orm import User
from app.models.schemas import ParseCodeRequest, SimulateRequest, SimulateResponse
from app.services.code_parser import CodeParseError, parse_qiskit_code
from app.services.qiskit_simulator import circuit_to_code, run_simulation

router = APIRouter(tags=["simulation"])


@router.post("/simulate", response_model=SimulateResponse)
def simulate(
    request: SimulateRequest,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_optional_user),
):
    if request.backend != "qiskit":
        raise HTTPException(
            status_code=501,
            detail=f"Backend '{request.backend}' is not yet implemented. Use 'qiskit' for now.",
        )

    try:
        counts, probabilities, statevector, bloch = run_simulation(
            request.circuit,
            request.shots,
            request.return_statevector,
        )
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    if user is not None:
        user.simulation_count = (user.simulation_count or 0) + 1
        db.commit()

    return SimulateResponse(
        counts=counts,
        probabilities=probabilities,
        statevector=statevector,
        bloch=bloch,
        qiskit_code=circuit_to_code(request.circuit),
        num_qubits=request.circuit.num_qubits,
    )


@router.post("/circuit/parse")
def parse_circuit(body: ParseCodeRequest):
    try:
        circuit = parse_qiskit_code(body.code)
    except CodeParseError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Could not parse circuit: {exc}") from exc
    return {
        "circuit": circuit,
        "qiskit_code": circuit_to_code(circuit),
    }
