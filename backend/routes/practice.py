from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any, Optional

from services.ai_engine import ai_engine
from services.analytics_engine import analytics_engine
from routes.documents import documents_db

router = APIRouter(prefix="/api/practice", tags=["practice"])

# In-memory store for user quiz results
quiz_results_db = [
    {"doc_id": "doc-ml-101", "score": 4, "total": 5, "percentage": 80.0, "topic": "Fundamentals", "timestamp": "2026-08-05"},
    {"doc_id": "doc-ml-101", "score": 5, "total": 5, "percentage": 100.0, "topic": "Study Methods", "timestamp": "2026-08-06"},
    {"doc_id": "doc-qc-202", "score": 2, "total": 5, "percentage": 40.0, "topic": "Advanced Formulas", "timestamp": "2026-08-06"},
    {"doc_id": "doc-dsa-303", "score": 4, "total": 5, "percentage": 80.0, "topic": "Analytics", "timestamp": "2026-08-07"}
]

class QuizSubmission(BaseModel):
    doc_id: str
    score: int
    total: int
    answers: List[Dict[str, Any]]
    topic: Optional[str] = "General"

@router.get("/{doc_id}")
def get_practice_materials(doc_id: str):
    if doc_id not in documents_db:
        raise HTTPException(status_code=404, detail="Document not found")
    
    doc = documents_db[doc_id]
    materials = ai_engine.generate_practice(doc["content"], doc["title"])
    return materials

@router.post("/submit")
def submit_quiz_results(submission: QuizSubmission):
    percentage = round((submission.score / max(1, submission.total)) * 100.0, 1)
    record = {
        "doc_id": submission.doc_id,
        "score": submission.score,
        "total": submission.total,
        "percentage": percentage,
        "topic": submission.topic or "General",
        "timestamp": "2026-08-07"
    }
    quiz_results_db.append(record)

    # Update document progress
    if submission.doc_id in documents_db:
        doc = documents_db[submission.doc_id]
        doc["progress"] = min(100, doc.get("progress", 0) + 15)
        doc["study_time_minutes"] = doc.get("study_time_minutes", 0) + 10

    # Compute updated topic mastery with Pandas/NumPy
    analytics = analytics_engine.calculate_topic_mastery(quiz_results_db)

    return {
        "message": "Quiz submission recorded successfully",
        "percentage": percentage,
        "mastery_update": analytics
    }
