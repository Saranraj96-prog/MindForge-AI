from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict, Any

from services.ai_engine import ai_engine
from routes.learning import learning_journeys_db

router = APIRouter(prefix="/api/tutor", tags=["tutor"])

class ContextualChatRequest(BaseModel):
    learning_id: Optional[str] = None
    unit_id: Optional[str] = None
    query: str
    chat_history: Optional[List[Dict[str, str]]] = []

@router.post("/chat")
def chat_with_tutor(req: ContextualChatRequest):
    if not req.query or not req.query.strip():
        raise HTTPException(status_code=400, detail="Please provide a query.")

    context = {}
    if req.learning_id and req.learning_id in learning_journeys_db:
        journey = learning_journeys_db[req.learning_id]
        context["topic"] = journey.get("topic")
        context["source_notes"] = journey.get("notes_text", "")

        units = journey.get("units", [])
        if req.unit_id:
            unit = next((u for u in units if u.get("id") == req.unit_id), None)
            if unit:
                context["unit_title"] = unit.get("title")
                context["subtopic_title"] = ", ".join([s.get("title", "") for s in unit.get("subtopics", [])])

    res = ai_engine.contextual_tutor_chat(req.query, context)
    return res
