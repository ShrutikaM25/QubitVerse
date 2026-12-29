import os
from typing import Any

from app.models.schemas import TutorMessage


FALLBACK_RESPONSES = {
    "superposition": (
        "Superposition means a qubit can exist in a linear combination of |0⟩ and |1⟩ "
        "until measured. Try placing an H gate on qubit 0 in the Circuit Lab — you'll see "
        "roughly 50/50 outcomes when you run the simulation."
    ),
    "entanglement": (
        "Entanglement links qubits so their measurement outcomes are correlated. "
        "Build a Bell state: H on qubit 0, then CNOT(0,1). You should only see |00⟩ and |11⟩."
    ),
    "bell": (
        "A Bell state is created with H followed by CNOT. It produces maximal entanglement "
        "between two qubits. Load the Bell State template in the Circuit Lab to try it."
    ),
    "hadamard": (
        "The Hadamard gate (H) maps |0⟩ → (|0⟩+|1⟩)/√2 and |1⟩ → (|0⟩−|1⟩)/√2. "
        "It's the go-to gate for creating superposition."
    ),
    "cnot": (
        "CNOT (controlled-X) flips the target qubit when the control is |1⟩. "
        "Combined with H, it creates entanglement — the foundation of many quantum algorithms."
    ),
}


def _keyword_reply(user_text: str) -> str | None:
    lower = user_text.lower()
    for keyword, response in FALLBACK_RESPONSES.items():
        if keyword in lower:
            return response
    return None


def _build_system_prompt(context: dict[str, Any]) -> str:
    module = context.get("module", "quantum fundamentals")
    page = context.get("page", "general")
    return (
        "You are QuantumLearn AI Tutor, an expert quantum computing educator. "
        f"The user is on the {page} page studying {module}. "
        "Explain concepts clearly with examples. Reference gates and circuits when helpful. "
        "Keep responses concise (2-4 paragraphs max)."
    )


async def generate_tutor_reply(
    messages: list[TutorMessage],
    context: dict[str, Any],
) -> tuple[str, list[str]]:
    last_user = next((m.content for m in reversed(messages) if m.role == "user"), "")

    api_key = os.getenv("OPENAI_API_KEY")
    if api_key:
        try:
            import httpx

            payload = {
                "model": os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
                "messages": [
                    {"role": "system", "content": _build_system_prompt(context)},
                    *[{"role": m.role, "content": m.content} for m in messages],
                ],
                "max_tokens": 600,
            }
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {api_key}"},
                    json=payload,
                )
                response.raise_for_status()
                reply = response.json()["choices"][0]["message"]["content"]
                suggestions = _suggestions_for_context(context)
                return reply, suggestions
        except Exception:
            pass

    keyword = _keyword_reply(last_user)
    if keyword:
        return keyword, _suggestions_for_context(context)

    return (
        "I'm your QuantumLearn tutor. Ask me about qubits, superposition, entanglement, "
        "quantum gates (H, X, CNOT), or how to build circuits in the lab. "
        "Set OPENAI_API_KEY in the backend for full AI-powered responses.",
        _suggestions_for_context(context),
    )


def _suggestions_for_context(context: dict[str, Any]) -> list[str]:
    page = context.get("page", "")
    if page == "lab":
        return [
            "What does the Hadamard gate do?",
            "How do I create a Bell state?",
            "Why do I see random measurement outcomes?",
        ]
    return [
        "Explain superposition with an example",
        "What is quantum entanglement?",
        "How does the CNOT gate work?",
    ]
