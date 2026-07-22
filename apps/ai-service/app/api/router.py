from fastapi import APIRouter, HTTPException
from app.models.schemas import (
    ProjectAnalysisRequest,
    ProjectAnalysisResponse,
    EmbeddingRequest,
    EmbeddingResponse,
)
from app.services.extractor import AIExtractorService
from app.services.vectorizer import VectorizerService

router = APIRouter()
extractor_service = AIExtractorService()
vectorizer_service = VectorizerService()

@router.post("/analyze", response_model=ProjectAnalysisResponse)
async def analyze_project(req: ProjectAnalysisRequest):
    try:
        return extractor_service.analyze_project(req)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/embed", response_model=EmbeddingResponse)
async def generate_embedding(req: EmbeddingRequest):
    try:
        vector = vectorizer_service.generate_embedding(req.text)
        return EmbeddingResponse(
            text=req.text,
            vector=vector,
            dimension=len(vector),
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
