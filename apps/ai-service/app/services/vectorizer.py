import logging
import math
from typing import List
from app.core.config import settings

logger = logging.getLogger(__name__)

class VectorizerService:
    def __init__(self):
        self.model = None
        try:
            from sentence_transformers import SentenceTransformer
            logger.info(f"Loading SentenceTransformer model: {settings.EMBEDDING_MODEL_NAME}")
            self.model = SentenceTransformer(settings.EMBEDDING_MODEL_NAME)
        except Exception as e:
            logger.warning(f"Could not load SentenceTransformers ({e}). Using deterministic pseudo-vectorizer.")

    def generate_embedding(self, text: str) -> List[float]:
        if self.model:
            embedding = self.model.encode(text)
            return embedding.tolist()
        else:
            return self._pseudo_vectorize(text, dim=384)

    def _pseudo_vectorize(self, text: str, dim: int = 384) -> List[float]:
        # Deterministic pseudo-random vector based on string hash for local dev fallback
        import hashlib
        seed = int(hashlib.sha256(text.encode('utf-8')).hexdigest(), 16)
        vec = []
        for i in range(dim):
            val = math.sin(seed + i * 0.1)
            vec.append(round(val, 6))
        # Normalize vector
        norm = math.sqrt(sum(x * x for x in vec))
        return [round(x / norm, 6) for x in vec]
