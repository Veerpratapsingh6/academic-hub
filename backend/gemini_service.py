
import os
import time
import random
import math
from dotenv import load_dotenv
from google import genai
from google.genai import types


load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY is missing from .env")

client = genai.Client(
    api_key=api_key,
    http_options=types.HttpOptions(timeout=120000)
)
  


def ask_gemini(question: str) -> str:
    max_attempts = 3

    for attempt in range(max_attempts):
        try:
            response = client.models.generate_content(
                model="gemini-3.5-flash",
                contents=question
            )

            return response.text or "No response generated."

        except Exception as error:
            error_message = str(error).lower()

            # Daily quota exhausted: retry mat karo
            is_daily_quota_error = (
                "generate_content_free_tier_requests" in error_message
                or "per_day" in error_message
                or "requests per day" in error_message
            )

            if is_daily_quota_error:
                raise

            # Temporary errors: retry karo
            is_temporary_error = (
                "503" in error_message
                or "504" in error_message
                or "unavailable" in error_message
                or "deadline_exceeded" in error_message
                or "too many requests" in error_message
                or (
                    "429" in error_message
                    or "resource_exhausted" in error_message
                )
            )

            if not is_temporary_error or attempt == max_attempts - 1:
                raise

            wait_time = (2 ** attempt) + random.uniform(0, 1)
            time.sleep(wait_time)

    return "No response generated."


def get_embedding(text: str, task_type: str = "RETRIEVAL_DOCUMENT") -> list[float]:

    response = client.models.embed_content(
        model="gemini-embedding-001",
        contents=text,
        config=types.EmbedContentConfig(
            task_type=task_type,
            output_dimensionality=768
        )
    )

    embedding = response.embeddings[0].values

    # Normalize embedding vector
    magnitude = math.sqrt(sum(value * value for value in embedding))

    if magnitude == 0:
        raise ValueError("Embedding vector has zero magnitude.")

    normalized_embedding = [
        value / magnitude for value in embedding
    ]

    return normalized_embedding


def get_embeddings(
    texts: list[str],
    task_type: str = "RETRIEVAL_DOCUMENT"
) -> list[list[float]]:

    if not texts:
        return []

    response = client.models.embed_content(
        model="gemini-embedding-001",
        contents=texts,
        config=types.EmbedContentConfig(
            task_type=task_type,
            output_dimensionality=768
        )
    )

    normalized_embeddings = []

    for item in response.embeddings:

        embedding = item.values

        magnitude = math.sqrt(
            sum(value * value for value in embedding)
        )

        if magnitude == 0:
            raise ValueError("Embedding vector has zero magnitude.")

        normalized_embeddings.append([
            value / magnitude for value in embedding
        ])

    if len(normalized_embeddings) != len(texts):
        raise ValueError("Embedding count does not match input count.")

    return normalized_embeddings
