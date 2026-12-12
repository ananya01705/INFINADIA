"""Local AI gateway for INFINADIA.
The deterministic case validator is always available. Optional OpenVINO/ONNX
models may enrich dialogue and clue phrasing, but never alter canonical facts.
"""
from __future__ import annotations
import os, hashlib
from pathlib import Path
from typing import Any
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="INFINADIA Local Mystery Engine", version="0.2.0")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

MODEL_PATH = Path(os.getenv("INFINADIA_MODEL_PATH", "models/mystery-assistant.onnx"))
BACKEND = os.getenv("INFINADIA_AI_BACKEND", "auto").lower()
_runtime: Any = None
_runtime_name = "deterministic"
_runtime_error: str | None = None

def load_runtime() -> None:
    global _runtime, _runtime_name, _runtime_error
    if not MODEL_PATH.exists():
        _runtime_name = "deterministic"
        return
    if BACKEND in ("auto", "openvino"):
        try:
            from openvino import Core
            core = Core()
            _runtime = core.compile_model(str(MODEL_PATH), "CPU")
            _runtime_name = "openvino"
            return
        except Exception as exc:
            _runtime_error = f"OpenVINO unavailable: {exc}"
    if BACKEND in ("auto", "onnx"):
        try:
            import onnxruntime as ort
            _runtime = ort.InferenceSession(str(MODEL_PATH), providers=["CPUExecutionProvider"])
            _runtime_name = "onnxruntime"
            return
        except Exception as exc:
            _runtime_error = f"ONNX Runtime unavailable: {exc}"
    _runtime_name = "deterministic"

@app.on_event("startup")
def startup() -> None:
    load_runtime()

class CaseRequest(BaseModel):
    seed: int = 20261212
    discovered: list[str] = Field(default_factory=list)
    character: str = "mara"
    topic: str = "intro"

class ValidateRequest(BaseModel):
    evidence: list[dict[str, Any]]
    hypotheses: list[dict[str, Any]]

@app.get("/health")
def health():
    return {"status":"ok","service":"infinadia-local-ai","backend":_runtime_name,"model_loaded":_runtime is not None,"model_path_exists":MODEL_PATH.exists(),"note":_runtime_error or "Canonical mystery logic remains local and deterministic."}

@app.post("/validate")
def validate(payload: ValidateRequest):
    ids = {item.get("id") for item in payload.evidence}
    errors: list[str] = []
    for item in payload.evidence:
        for required in item.get("requires", []):
            if required not in ids:
                errors.append(f"{item.get('id')} requires missing evidence {required}")
    for hypothesis in payload.hypotheses:
        missing = [x for x in hypothesis.get("requires", []) if x not in ids]
        if missing:
            errors.append(f"{hypothesis.get('id')} has missing requirements: {missing}")
    return {"valid": not errors, "errors": errors, "evidence_count": len(ids), "hypothesis_count": len(payload.hypotheses)}

@app.post("/variation")
def variation(payload: CaseRequest):
    digest = hashlib.sha256(str(payload.seed).encode()).hexdigest()
    weather = ["black rain", "sea fog", "dry thunder", "winter mist"][int(digest[:4],16)%4]
    details = ["A blue thread is caught in the archive latch.", "A catalogue number appears twice in the old register.", "The clock in the west hall is seven minutes slow.", "A pressed flower rests inside the witness ledger."][int(digest[4:8],16)%4]
    return {"seed":payload.seed,"weather":weather,"ambient_detail":details,"backend":_runtime_name,"canonical_truth_unchanged":True}

@app.post("/dialogue")
def dialogue(payload: CaseRequest):
    # Safe fallback: only contextualizes authored dialogue. It does not invent facts.
    lines = {
      "mara": {"intro":"You have no idea what this city does to people who keep old records.","ledger":"That page was replaced. I asked for it to be preserved. Someone overruled me.","witness":"The lamplighter is not lying. But he is not telling you everything.","letter":"Ilyra asked me to keep you away until you were ready."},
      "rowan": {"intro":"I lit those streets for forty years. I know what a warning sounds like.","witness":"I carried the ledger. I did not know what was written inside.","mechanism":"The ninth strike was never meant for the tower. It was meant for the gate."},
      "elias": {"intro":"History is not a collection of facts. It is a collection of decisions about which facts survive.","portrait":"The empty chair belonged to Councillor Sera. She voted against the delay.","marginalia":"My family kept that portrait. They never explained why one chair was empty."}
    }
    return {"character":payload.character,"topic":payload.topic,"text":lines.get(payload.character,lines["mara"]).get(payload.topic,lines.get(payload.character,lines["mara"])["intro"]),"backend":_runtime_name,"generated":False,"reason":"Authored deterministic fallback; connect a compatible local text model for generative dialogue."}
