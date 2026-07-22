from pydantic import BaseModel, Field
from typing import List, Optional

class ProjectAnalysisRequest(BaseModel):
    project_id: str
    title: str
    description: str
    github_url: Optional[str] = None
    evidence_texts: List[str] = []

class TechnologyItem(BaseModel):
    name: str
    role: str

class ChallengeItem(BaseModel):
    title: str
    description: str
    resolution: str

class InferredSkillItem(BaseModel):
    skill_name: str
    evidence_summary: str
    confidence: float

class ProjectAnalysisResponse(BaseModel):
    problem_statement: str
    domain: str
    technologies: List[TechnologyItem]
    architecture_pattern: str
    difficulty_rating: int = Field(ge=1, le=5)
    challenges: List[ChallengeItem]
    inferred_skills: List[InferredSkillItem]
    executive_summary: str
    confidence_score: float = Field(ge=0.0, le=1.0)
    reasoning: str

class EmbeddingRequest(BaseModel):
    text: str

class EmbeddingResponse(BaseModel):
    text: str
    vector: List[float]
    dimension: int
