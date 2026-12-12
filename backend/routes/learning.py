import uuid
import asyncio
from fastapi import APIRouter, HTTPException, UploadFile, File, Form, BackgroundTasks
from typing import Optional, List, Dict, Any
from pydantic import BaseModel

from services.document_processor import DocumentProcessor
from services.ai_engine import ai_engine
from services.analytics_engine import analytics_engine

router = APIRouter(prefix="/api/learning", tags=["learning"])

DEFAULT_DEMO_JOURNEY = {
    "id": "learn-demo-cardio",
    "topic": "Cardiovascular System",
    "title": "Cardiovascular Physiology & Clinical Anatomy",
    "category": "Medicine",
    "description": "Master cardiac structures, hemodynamics, electrical conduction, and clinical pathology.",
    "estimated_duration_minutes": 240,
    "difficulty": "Intermediate",
    "units": [
      {
        "id": "unit-1",
        "title": "Cardiac Structure & Chambers",
        "order": 1,
        "description": "Anatomy of the heart chambers, myocardium, and pericardial sac.",
        "subtopics": [
          { "id": "sub-1-1", "title": "Atria & Ventricles Anatomy", "order": 1 },
          { "id": "sub-1-2", "title": "Pericardial Wall Structure", "order": 2 }
        ]
      },
      {
        "id": "unit-2",
        "title": "Valvular Mechanics & Blood Flow Path",
        "order": 2,
        "description": "Atrioventricular and semilunar valve dynamics.",
        "subtopics": [
          { "id": "sub-2-1", "title": "Tricuspid and Mitral Valve Dynamics", "order": 1 },
          { "id": "sub-2-2", "title": "Pulmonary & Aortic Blood Pathway", "order": 2 }
        ]
      },
      {
        "id": "unit-3",
        "title": "Electrical Conduction & Cardiac Cycle",
        "order": 3,
        "description": "Sinoatrial node pacemaking and ECG waveforms.",
        "subtopics": [
          { "id": "sub-3-1", "title": "SA Node & AV Node Depolarization", "order": 1 },
          { "id": "sub-3-2", "title": "Bundle of His & Purkinje Fibers", "order": 2 }
        ]
      },
      {
        "id": "unit-4",
        "title": "Coronary Circulation & Hemodynamics",
        "order": 4,
        "description": "Coronary arterial supply, cardiac output calculation, and systemic vascular resistance.",
        "subtopics": [
          { "id": "sub-4-1", "title": "Left & Right Coronary Artery Perfusion", "order": 1 },
          { "id": "sub-4-2", "title": "Stroke Volume, Heart Rate & Cardiac Output Mechanics", "order": 2 }
        ]
      },
      {
        "id": "unit-5",
        "title": "Cardiac Pathology & Clinical Management",
        "order": 5,
        "description": "Heart failure mechanisms, myocardial infarction biomarkers, and pharmacological interventions.",
        "subtopics": [
          { "id": "sub-5-1", "title": "Ischemic Heart Disease & Infarction Cascades", "order": 1 },
          { "id": "sub-5-2", "title": "Heart Failure & Therapeutic Pharmacotherapy", "order": 2 }
        ]
      }
    ],
    "completed_unit_ids": [],
    "current_unit_index": 0
}

import os
import json

DB_FILE = os.path.join(os.path.dirname(__file__), "..", "data", "learning_store.json")

def load_db():
    if os.path.exists(DB_FILE):
        try:
            with open(DB_FILE, "r") as f:
                data = json.load(f)
                journeys = data.get("journeys", {})
                contents = data.get("contents", {})
                if "learn-demo-cardio" not in journeys:
                    journeys["learn-demo-cardio"] = DEFAULT_DEMO_JOURNEY
                return journeys, contents
        except Exception:
            pass
    return {"learn-demo-cardio": DEFAULT_DEMO_JOURNEY}, {}

def save_db():
    try:
        os.makedirs(os.path.dirname(DB_FILE), exist_ok=True)
        with open(DB_FILE, "w") as f:
            json.dump({"journeys": learning_journeys_db, "contents": unit_contents_db}, f, indent=2)
    except Exception:
        pass

# In-memory & persisted storage for active learning journeys & unit contents
learning_journeys_db, unit_contents_db = load_db()

class StartLearningRequest(BaseModel):
    topic: str
    notes_text: Optional[str] = None


def _prefetch_first_unit(learning_id: str):
    """Runs in background thread: pre-generates unit 1 content so it's instant when the user clicks it."""
    try:
        journey = learning_journeys_db.get(learning_id)
        if not journey:
            return
        units = journey.get("units", [])
        if not units:
            return
        first_unit = units[0]
        content_key = f"{learning_id}_{first_unit.get('id', 'unit-1')}"
        if content_key not in unit_contents_db:
            content = ai_engine.generate_unit_content(
                journey.get("topic", "Active Subject"),
                first_unit,
                journey.get("notes_text") or None
            )
            unit_contents_db[content_key] = content
            save_db()
    except Exception:
        pass  # Silent fail — user will just see normal on-demand generation


@router.post("/start")
async def start_learning_journey(req: StartLearningRequest, background_tasks: BackgroundTasks):
    if not req.topic or not req.topic.strip():
        raise HTTPException(status_code=400, detail="Please enter a topic you would like to learn.")

    learning_id = f"learn-{uuid.uuid4().hex[:8]}"

    try:
        # Run curriculum generation in thread so it doesn't block event loop
        curriculum = await asyncio.to_thread(
            ai_engine.generate_learning_path, req.topic, req.notes_text
        )

        units = curriculum.get("units", [])
        if not isinstance(units, list) or len(units) < 1:
            clean_t = req.topic.strip() if req.topic else "General Studies"
            domain = ai_engine.detect_domain(clean_t, req.notes_text or "")
            units = ai_engine._get_fallback_units(clean_t, domain)

        journey = {
            "id": learning_id,
            "topic": req.topic,
            "title": curriculum.get("title", req.topic),
            "category": curriculum.get("category", "General Studies"),
            "description": curriculum.get("description", f"Learning journey for {req.topic}"),
            "estimated_duration_minutes": curriculum.get("estimated_duration_minutes", 240),
            "difficulty": curriculum.get("difficulty", "Intermediate"),
            "units": units,
            "completed_unit_ids": [],
            "current_unit_index": 0,
            "notes_text": req.notes_text or "",
            "created_at": uuid.uuid4().hex[:6]
        }

        learning_journeys_db[learning_id] = journey
        save_db()

        # Pre-fetch unit 1 content in background so first unit loads instantly
        background_tasks.add_task(_prefetch_first_unit, learning_id)

        return {
            "message": "Learning journey created successfully!",
            "learning_id": learning_id,
            "journey": journey
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate learning path: {str(e)}")


@router.post("/upload-and-start")
async def upload_notes_and_start(
    background_tasks: BackgroundTasks,
    topic: str = Form(...),
    file: Optional[UploadFile] = File(None)
):
    notes_text = ""
    if file:
        file_bytes = await file.read()
        extracted = await asyncio.to_thread(DocumentProcessor.extract_text, file_bytes, file.filename or "notes.txt")
        notes_text = DocumentProcessor.clean_text(extracted)

    req = StartLearningRequest(topic=topic, notes_text=notes_text)
    return await start_learning_journey(req, background_tasks)


@router.get("/{learning_id}")
def get_learning_journey(learning_id: str):
    if learning_id not in learning_journeys_db:
        all_j = [j for j in learning_journeys_db.values() if j.get("id") != "learn-demo-cardio"]
        return all_j[-1] if all_j else learning_journeys_db.get("learn-demo-cardio", DEFAULT_DEMO_JOURNEY)
    return learning_journeys_db[learning_id]


@router.get("/{learning_id}/mindmap")
async def get_learning_mindmap(learning_id: str):
    journey = learning_journeys_db.get(learning_id)
    if not journey:
        all_j = [j for j in learning_journeys_db.values() if j.get("id") != "learn-demo-cardio"]
        journey = all_j[-1] if all_j else learning_journeys_db.get("learn-demo-cardio", DEFAULT_DEMO_JOURNEY)

    mindmap = await asyncio.to_thread(
        ai_engine.generate_mindmap, journey["topic"], journey.get("notes_text")
    )
    return mindmap


@router.get("/{learning_id}/unit/{unit_id}")
async def get_learning_unit_content(learning_id: str, unit_id: str):
    journey = learning_journeys_db.get(learning_id)
    if not journey:
        all_j = [j for j in learning_journeys_db.values() if j.get("id") != "learn-demo-cardio"]
        journey = all_j[-1] if all_j else learning_journeys_db.get("learn-demo-cardio", DEFAULT_DEMO_JOURNEY)

    units = journey.get("units", [])
    target_unit = next((u for u in units if u.get("id") == unit_id), units[0] if units else {"id": unit_id, "title": "Core Unit"})

    content_key = f"{journey.get('id')}_{unit_id}"

    # Return instantly if already cached (pre-fetched or previously viewed)
    if content_key in unit_contents_db:
        return unit_contents_db[content_key]

    # Generate in thread so FastAPI event loop stays responsive
    try:
        content = await asyncio.to_thread(
            ai_engine.generate_unit_content,
            journey.get("topic", "Active Subject"),
            target_unit,
            journey.get("notes_text") or None
        )
        unit_contents_db[content_key] = content
        save_db()
        return content
    except Exception:
        # Use fallback (always from domain knowledge, returns instantly)
        return ai_engine.generate_unit_content(journey.get("topic", "Active Subject"), target_unit)


@router.post("/{learning_id}/unit/{unit_id}/complete")
async def complete_unit(learning_id: str, unit_id: str, background_tasks: BackgroundTasks, duration_seconds: Optional[int] = 180):
    """
    CRITICAL: Updates progress ONLY when the user explicitly clicks Finish & Next!
    Also pre-fetches the NEXT unit content in background for instant loading.
    """
    if learning_id not in learning_journeys_db:
        raise HTTPException(status_code=404, detail="Learning journey not found.")

    journey = learning_journeys_db[learning_id]
    completed = journey.get("completed_unit_ids", [])

    if unit_id not in completed:
        completed.append(unit_id)
        journey["completed_unit_ids"] = completed
        journey["current_unit_index"] = min(len(journey["units"]) - 1, journey.get("current_unit_index", 0) + 1)

    # Pre-fetch NEXT unit content in background so it loads instantly
    units = journey.get("units", [])
    next_idx = journey["current_unit_index"]
    if next_idx < len(units):
        next_unit_id = units[next_idx].get("id")
        next_content_key = f"{learning_id}_{next_unit_id}"
        if next_content_key not in unit_contents_db:
            background_tasks.add_task(_prefetch_unit, learning_id, next_unit_id)

    # Log real session duration in analytics
    analytics_engine.log_learning_session(
        learning_id=learning_id,
        topic=journey["topic"],
        unit_id=unit_id,
        subtopic_id=unit_id,
        duration_seconds=duration_seconds or 180,
        completed=True
    )

    save_db()

    return {
        "message": "Unit completed!",
        "completed_unit_ids": completed,
        "current_unit_index": journey["current_unit_index"],
        "progress_percentage": round((len(completed) / max(1, len(journey["units"]))) * 100.0, 1)
    }


def _prefetch_unit(learning_id: str, unit_id: str):
    """Background pre-fetch for a specific unit."""
    try:
        journey = learning_journeys_db.get(learning_id)
        if not journey:
            return
        units = journey.get("units", [])
        target = next((u for u in units if u.get("id") == unit_id), None)
        if not target:
            return
        content_key = f"{learning_id}_{unit_id}"
        if content_key not in unit_contents_db:
            content = ai_engine.generate_unit_content(
                journey.get("topic", "Active Subject"),
                target,
                journey.get("notes_text") or None
            )
            unit_contents_db[content_key] = content
            save_db()
    except Exception:
        pass
