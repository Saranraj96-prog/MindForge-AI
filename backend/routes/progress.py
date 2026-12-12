from fastapi import APIRouter, Response, HTTPException
from services.analytics_engine import analytics_engine
from routes.learning import learning_journeys_db

router = APIRouter(prefix="/api/progress", tags=["progress"])

@router.get("/{learning_id}")
def get_learning_progress(learning_id: str):
    if learning_id not in learning_journeys_db:
        raise HTTPException(status_code=404, detail="Learning journey not found.")

    journey = learning_journeys_db[learning_id]
    total_units = len(journey.get("units", []))
    completed_units = len(journey.get("completed_unit_ids", []))

    metrics = analytics_engine.compute_learning_analytics(learning_id, total_units, completed_units)
    return {
        "learning_id": learning_id,
        "topic": journey.get("topic"),
        "title": journey.get("title"),
        "metrics": metrics
    }

@router.get("/export/csv/{learning_id}")
def export_csv_analytics(learning_id: str):
    csv_data = analytics_engine.export_csv_report(learning_id)
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=MindForge_Analytics_{learning_id}.csv"}
    )
