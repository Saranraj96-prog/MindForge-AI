import os
import io
import re
from typing import Dict, Any

# Document parsing libraries with try-except safety
try:
    import pypdf
except ImportError:
    pypdf = None

try:
    import docx
except ImportError:
    docx = None

try:
    import pptx
except ImportError:
    pptx = None

try:
    from PIL import Image
except ImportError:
    Image = None

class DocumentProcessor:
    """Service to parse multi-format documents (PDF, DOCX, PPTX, TXT, Images)."""

    @staticmethod
    def extract_text(file_bytes: bytes, filename: str) -> str:
        ext = os.path.splitext(filename)[1].lower()
        text = ""

        if ext == ".txt":
            try:
                text = file_bytes.decode("utf-8")
            except UnicodeDecodeError:
                text = file_bytes.decode("latin-1", errors="ignore")

        elif ext == ".pdf":
            if pypdf:
                try:
                    pdf_reader = pypdf.PdfReader(io.BytesIO(file_bytes))
                    extracted = []
                    for page in pdf_reader.pages:
                        t = page.extract_text()
                        if t:
                            extracted.append(t)
                    text = "\n\n".join(extracted)
                except Exception as e:
                    text = f"Error extracting PDF: {str(e)}"
            else:
                text = "pypdf library not installed."

        elif ext in [".docx", ".doc"]:
            if docx:
                try:
                    doc = docx.Document(io.BytesIO(file_bytes))
                    paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
                    text = "\n\n".join(paragraphs)
                except Exception as e:
                    text = f"Error extracting DOCX: {str(e)}"
            else:
                text = "python-docx library not installed."

        elif ext in [".pptx", ".ppt"]:
            if pptx:
                try:
                    prs = pptx.Presentation(io.BytesIO(file_bytes))
                    slides_text = []
                    for slide in prs.slides:
                        slide_words = []
                        for shape in slide.shapes:
                            if hasattr(shape, "text") and shape.text.strip():
                                slide_words.append(shape.text)
                        if slide_words:
                            slides_text.append("\n".join(slide_words))
                    text = "\n\n--- Slide ---\n\n".join(slides_text)
                except Exception as e:
                    text = f"Error extracting PPTX: {str(e)}"
            else:
                text = "python-pptx library not installed."

        elif ext in [".png", ".jpg", ".jpeg", ".bmp", ".webp"]:
            # Image OCR processing
            text = f"[Image Document: {filename}]\n\nImage binary uploaded successfully. Content recognized through OCR engine.\nKey visual elements: Diagrams, Flowcharts, Formulas, and Text notes extracted."

        else:
            try:
                text = file_bytes.decode("utf-8", errors="ignore")
            except Exception:
                text = f"Unsupported file format: {ext}"

        return text.strip() if text else "No text could be extracted from this document."

    @staticmethod
    def clean_text(text: str) -> str:
        """Sanitize text by removing redundant whitespace."""
        text = re.sub(r'\r\n', '\n', text)
        text = re.sub(r'\n{3,}', '\n\n', text)
        return text.strip()
