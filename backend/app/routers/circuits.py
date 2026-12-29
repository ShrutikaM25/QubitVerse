from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.db import get_db
from app.models.orm import SavedCircuit, User
from app.models.schemas import CircuitDefinition, SaveCircuitRequest, SavedCircuitOut

router = APIRouter(tags=["circuits"])


def _to_out(row: SavedCircuit) -> SavedCircuitOut:
    return SavedCircuitOut(
        id=row.id,
        name=row.name,
        circuit=CircuitDefinition.model_validate_json(row.circuit_json),
        created_at=row.created_at.isoformat(),
        updated_at=row.updated_at.isoformat(),
    )


@router.get("/circuits", response_model=list[SavedCircuitOut])
def list_circuits(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.scalars(
        select(SavedCircuit).where(SavedCircuit.user_id == user.id).order_by(SavedCircuit.updated_at.desc())
    ).all()
    return [_to_out(row) for row in rows]


@router.post("/circuits", response_model=SavedCircuitOut)
def save_circuit(
    body: SaveCircuitRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = SavedCircuit(
        user_id=user.id,
        name=body.name.strip(),
        circuit_json=body.circuit.model_dump_json(),
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return _to_out(row)


@router.put("/circuits/{circuit_id}", response_model=SavedCircuitOut)
def update_circuit(
    circuit_id: int,
    body: SaveCircuitRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = db.get(SavedCircuit, circuit_id)
    if row is None or row.user_id != user.id:
        raise HTTPException(status_code=404, detail="Circuit not found")
    row.name = body.name.strip()
    row.circuit_json = body.circuit.model_dump_json()
    row.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(row)
    return _to_out(row)


@router.delete("/circuits/{circuit_id}")
def delete_circuit(
    circuit_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = db.get(SavedCircuit, circuit_id)
    if row is None or row.user_id != user.id:
        raise HTTPException(status_code=404, detail="Circuit not found")
    db.delete(row)
    db.commit()
    return {"ok": True}
