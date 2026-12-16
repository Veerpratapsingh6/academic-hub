
import os
import time

from database import SessionLocal
import models
from main import get_cached_pdf_text, create_text_chunks
from gemini_service import get_embeddings


TEST_DOCUMENT_ID = 8
BATCH_SIZE = 10
BATCH_DELAY = 5

db = SessionLocal()

try:
    document = db.query(models.Document).filter(
        models.Document.id == TEST_DOCUMENT_ID
    ).first()

    if not document:
        print("Document not found.")
        raise SystemExit

    existing_chunks = db.query(
        models.DocumentChunk
    ).filter(
        models.DocumentChunk.document_id == document.id
    ).count()

    if existing_chunks > 0:
        print("Document already indexed. Skipping.")
        raise SystemExit

    file_path = document.file_path.replace("\\", os.sep)

    if not os.path.isabs(file_path):
        file_path = os.path.join(
            os.path.dirname(__file__),
            file_path
        )

    if not os.path.exists(file_path):
        print("PDF file not found:", file_path)
        raise SystemExit

    pdf_text = get_cached_pdf_text(
        file_path,
        os.path.getmtime(file_path)
    )

    chunks = create_text_chunks(pdf_text) if pdf_text else []

    if not chunks:
        print("No chunks found.")
        raise SystemExit

    document_chunks = []

    for start in range(0, len(chunks), BATCH_SIZE):

        batch = chunks[start:start + BATCH_SIZE]

        embeddings = get_embeddings([
            chunk["chunk_text"] for chunk in batch
        ])

        if len(embeddings) != len(batch):
            raise ValueError("Embedding count mismatch.")

        for batch_index, (chunk, embedding) in enumerate(
            zip(batch, embeddings)
        ):

            if len(embedding) != 768:
                raise ValueError("Invalid embedding dimensions.")

            document_chunks.append(
                models.DocumentChunk(
                    document_id=document.id,
                    chunk_index=start + batch_index,
                    page_number=chunk["page_number"],
                    chunk_text=chunk["chunk_text"],
                    embedding=embedding
                )
            )

        print(
            f"Processed batch: "
            f"{start + 1} to {start + len(batch)}"
        )

        if start + BATCH_SIZE < len(chunks):
            time.sleep(BATCH_DELAY)

    db.add_all(document_chunks)
    db.commit()

    print(
        f"SUCCESS: {document.title} | "
        f"{len(document_chunks)} chunks saved."
    )

except Exception as e:
    db.rollback()
    print("INDEXING FAILED:", str(e))

finally:
    db.close()
