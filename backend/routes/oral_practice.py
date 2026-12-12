from fastapi import APIRouter, HTTPException, UploadFile, File
from pydantic import BaseModel
from typing import Optional, List, Dict, Any

from services.ai_engine import ai_engine
from services.analytics_engine import analytics_engine
from routes.learning import learning_journeys_db, unit_contents_db, DEFAULT_DEMO_JOURNEY
from ai.provider_abstraction import ai_failover_manager

router = APIRouter(prefix="/api/oral", tags=["oral"])

class OralQuestionRequest(BaseModel):
    learning_id: str
    unit_id: Optional[str] = None
    subtopic_id: Optional[str] = None
    difficulty: Optional[str] = "Medium"
    unit_content_text: Optional[str] = None

class OralEvaluationRequest(BaseModel):
    learning_id: str
    question_data: Dict[str, Any]
    transcript: str

@router.get("/topics/{learning_id}")
def get_oral_practice_topics(learning_id: str):
    journey = learning_journeys_db.get(learning_id, DEFAULT_DEMO_JOURNEY)
    units = journey.get("units", [])

    topics_structure = []
    for u in units:
        topics_structure.append({
            "unit_id": u.get("id"),
            "unit_title": u.get("title"),
            "subtopics": u.get("subtopics", [])
        })

    return {
        "learning_id": learning_id,
        "topic": journey.get("topic"),
        "units": topics_structure
    }

@router.post("/question")
def generate_oral_question(req: OralQuestionRequest):
    journey = learning_journeys_db.get(req.learning_id)
    if not journey:
        # Retrieve the latest active user journey instead of hardcoded demo
        all_journeys = [j for j in learning_journeys_db.values() if j.get("id") != "learn-demo-cardio"]
        journey = all_journeys[-1] if all_journeys else learning_journeys_db.get("learn-demo-cardio", DEFAULT_DEMO_JOURNEY)

    units = journey.get("units", [])
    
    target_unit = next((u for u in units if u.get("id") == req.unit_id), units[0] if units else {})
    unit_title = target_unit.get("title", "General Unit")
    subtopics = target_unit.get("subtopics", [])
    subtopic_title = subtopics[0].get("title") if isinstance(subtopics, list) and subtopics and isinstance(subtopics[0], dict) else "Core Concepts"

    # Retrieve stored lesson explanation text from unit_contents_db or request payload
    unit_content_text = req.unit_content_text
    if not unit_content_text and target_unit.get("id"):
        content_key = f"{journey.get('id')}_{target_unit.get('id')}"
        stored_content = unit_contents_db.get(content_key, {})
        if stored_content:
            unit_content_text = stored_content.get("explanation", "")

    question_data = ai_engine.generate_oral_questions(
        topic=journey.get("topic", "Subject"),
        unit_title=unit_title,
        subtopic_title=subtopic_title,
        difficulty=req.difficulty or "Medium",
        notes_text=journey.get("notes_text", ""),
        unit_content_text=unit_content_text
    )

    if not isinstance(question_data, dict) or "question" not in question_data:
        question_data = {
            "question_id": f"oral-q-{req.unit_id or 'gen'}",
            "question": f"Explain the fundamental mechanisms and principles of {subtopic_title} in {unit_title}, focusing on key operational components.",
            "difficulty": req.difficulty or "Medium",
            "marks": 2,
            "preparation_time_seconds": 120,
            "model_answer": f"The core principles of {subtopic_title} involve understanding its primary operational framework and practical applications within {unit_title} for {journey.get('topic')}.",
            "key_points": [
                f"Core definition and role of {subtopic_title}",
                f"Main mechanism within {unit_title}",
                f"Practical domain applications in {journey.get('topic')}"
            ],
            "rubric": "Full marks awarded for covering core definition, primary mechanism, and practical significance."
        }

    question_data["learning_id"] = journey.get("id", req.learning_id)
    question_data["topic"] = journey.get("topic", "Subject")
    question_data["unit_id"] = req.unit_id or target_unit.get("id", "unit-1")
    question_data["subtopic_id"] = req.subtopic_id or "sub-1"

    return question_data

@router.post("/evaluate")
def evaluate_oral_answer(req: OralEvaluationRequest):
    if not req.transcript or not req.transcript.strip():
        raise HTTPException(status_code=400, detail="Please record or type your spoken answer first.")

    eval_result = ai_engine.evaluate_oral_answer(req.question_data, req.transcript)
    
    # Log attempt into Pandas & NumPy analytics engine
    analytics_engine.log_oral_attempt(
        learning_id=req.learning_id,
        topic=req.question_data.get("topic", "Subject"),
        unit_id=req.question_data.get("unit_id", "unit-1"),
        subtopic_id=req.question_data.get("subtopic_id", "sub-1"),
        score=eval_result.get("score", 0),
        max_score=eval_result.get("max_score", 2),
        weak_subtopics=eval_result.get("weak_subtopics", [])
    )

    return eval_result

from fastapi import Form

@router.post("/transcribe")
async def transcribe_audio_file(
    file: UploadFile = File(...),
    content_type: Optional[str] = Form(None)
):
    try:
        audio_bytes = await file.read()
        filename = file.filename or "speech.webm"
        mime = content_type or file.content_type or "audio/webm"
        transcript = ai_failover_manager.transcribe_audio(audio_bytes, filename, mime)
        return {"transcript": transcript}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Transcription failed: {str(e)}")
