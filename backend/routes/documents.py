import uuid
from datetime import datetime
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from typing import List, Optional
from pydantic import BaseModel

from services.document_processor import DocumentProcessor
from services.ai_engine import ai_engine
from utils.sample_data import SAMPLE_DOCUMENTS

router = APIRouter(prefix="/api/documents", tags=["documents"])

documents_db = {doc["id"]: doc for doc in SAMPLE_DOCUMENTS}

class DocumentResponse(BaseModel):
    id: str
    title: str
    category: str
    file_type: str
    upload_date: str
    size_kb: float
    progress: int
    study_time_minutes: int
    content: str

@router.get("", response_model=List[DocumentResponse])
def get_documents(query: Optional[str] = None):
    docs = list(documents_db.values())
    if query:
        q = query.lower()
        docs = [d for d in docs if q in d["title"].lower() or q in d["category"].lower() or q in d["content"].lower()]
    return docs

@router.get("/{doc_id}")
def get_document_by_id(doc_id: str):
    if doc_id not in documents_db:
        raise HTTPException(status_code=404, detail="Document not found")
    return {"document": documents_db[doc_id]}

@router.get("/{doc_id}/mindmap")
def get_document_mindmap(doc_id: str):
    if doc_id not in documents_db:
        raise HTTPException(status_code=404, detail="Document not found")
    doc = documents_db[doc_id]
    mindmap = ai_engine.generate_mindmap(doc["title"], doc.get("content"))
    return mindmap

@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    category: Optional[str] = Form("General Studies")
):
    try:
        file_bytes = await file.read()
        filename = file.filename or "uploaded_doc.txt"
        file_ext = filename.split(".")[-1].lower() if "." in filename else "txt"
        size_kb = round(len(file_bytes) / 1024.0, 2)

        extracted_text = DocumentProcessor.extract_text(file_bytes, filename)
        cleaned_text = DocumentProcessor.clean_text(extracted_text)

        doc_id = f"doc-{uuid.uuid4().hex[:8]}"
        new_doc = {
            "id": doc_id,
            "title": filename,
            "category": category or "General Studies",
            "file_type": file_ext,
            "upload_date": datetime.now().strftime("%Y-%m-%d"),
            "size_kb": size_kb,
            "progress": 0,
            "study_time_minutes": 1,
            "content": cleaned_text
        }

        documents_db[doc_id] = new_doc
        return {
            "message": "Document uploaded successfully!",
            "document": new_doc
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process upload: {str(e)}")

@router.delete("/{doc_id}")
def delete_document(doc_id: str):
    if doc_id in documents_db:
        del documents_db[doc_id]
        return {"message": "Document deleted"}
    raise HTTPException(status_code=404, detail="Document not found")
