import tempfile
from services.storage_service import is_cloud_file, download_file
import os
from functools import lru_cache

import pymupdf
import pytesseract
from PIL import Image
from pypdf import PdfReader
from sqlalchemy.orm import Session

import models
from database import SessionLocal
from gemini_service import get_embedding


pytesseract.pytesseract.tesseract_cmd = os.getenv(
    "TESSERACT_CMD",
    "tesseract"
)


@lru_cache(maxsize=32)
def get_cached_pdf_text(file_path: str, modified_time: float) -> str:
    return extract_pdf_text(file_path)


def extract_pdf_text(file_path: str) -> str:
    reader = PdfReader(file_path)

    extracted_text = []
    ocr_pages = 0

    with pymupdf.open(file_path) as pdf_document:
        for page_number, page in enumerate(reader.pages, start=1):
            page_text = page.extract_text() or ""

            if len(page_text.strip()) < 100:
                ocr_pages += 1
                pdf_page = pdf_document[page_number - 1]

                pix = pdf_page.get_pixmap(
                    matrix=pymupdf.Matrix(2, 2),
                    alpha=False
                )

                image = Image.frombytes(
                    "RGB",
                    [pix.width, pix.height],
                    pix.samples
                )

                ocr_text = pytesseract.image_to_string(
                    image,
                    lang="eng+hin"
                )

                if len(ocr_text.strip()) > len(page_text.strip()):
                    page_text = ocr_text

            if page_text.strip():
                extracted_text.append(
                    f"[Page {page_number}]\n{page_text.strip()}"
                )

    print(f"Total pages processed for OCR: {ocr_pages}")

    return "\n\n".join(extracted_text).strip()


def create_text_chunks(
    pdf_text: str,
    chunk_size: int = 1000,
    overlap: int = 200
) -> list[dict]:

    chunks = []

    pages = pdf_text.split("[Page ")

    for page in pages:
        if not page.strip():
            continue

        page_number_text, separator, page_text = page.partition("]")

        if not separator:
            continue

        page_number = int(page_number_text.strip())
        page_text = page_text.strip()

        start = 0

        while start < len(page_text):
            end = start + chunk_size

            chunk_text = page_text[start:end].strip()

            if chunk_text:
                chunks.append({
                    "page_number": page_number,
                    "chunk_text": chunk_text
                })

            if end >= len(page_text):
                break

            start = end - overlap

    return chunks


def process_document_background(document_id: int, file_path: str):

    db = SessionLocal()
    temp_file_path = None

    try:
        if not file_path.lower().endswith(".pdf"):
            return
        
        if is_cloud_file(file_path):
            file_bytes = download_file(file_path)
        
            with tempfile.NamedTemporaryFile(
                suffix=".pdf",
                delete=False
            ) as temp_file:
                temp_file.write(file_bytes)
                temp_file_path = temp_file.name
        
            processing_path = temp_file_path
        else:
            processing_path = file_path
        
        pdf_text = get_cached_pdf_text(
            processing_path,
            os.path.getmtime(processing_path)
        )

        if not pdf_text:
            print(f"Document {document_id}: No PDF text found.")
            return

        chunks = create_text_chunks(pdf_text)

        if not chunks:
            print(f"Document {document_id}: No chunks created.")
            return

        document_chunks = []

        for index, chunk in enumerate(chunks):

            embedding = get_embedding(
                chunk["chunk_text"],
                task_type="RETRIEVAL_DOCUMENT"
            )

            document_chunks.append(
                models.DocumentChunk(
                    document_id=document_id,
                    chunk_index=index,
                    page_number=chunk["page_number"],
                    chunk_text=chunk["chunk_text"],
                    embedding=embedding
                )
            )

        db.query(models.DocumentChunk).filter(
            models.DocumentChunk.document_id == document_id
        ).delete(synchronize_session=False)

        db.add_all(document_chunks)
        db.commit()

        print(
            f"Document {document_id}: "
            f"{len(document_chunks)} chunks processed successfully."
        )

    except Exception as e:
        db.rollback()
        print(f"Document {document_id} processing failed: {e}")

    finally:
        db.close()
    
        if temp_file_path and os.path.exists(temp_file_path):
            os.remove(temp_file_path)


def semantic_search(
    query: str,
    db: Session,
    top_k: int = 5,
    document_id: int | None = None
):
    query_embedding = get_embedding(
        query,
        task_type="RETRIEVAL_QUERY"
    )

    query_results = db.query(models.DocumentChunk)

    if document_id is not None:
        query_results = query_results.filter(
            models.DocumentChunk.document_id == document_id
        )

    results = query_results.order_by(
        models.DocumentChunk.embedding.cosine_distance(
            query_embedding
        )
    ).limit(top_k).all()

    return results
