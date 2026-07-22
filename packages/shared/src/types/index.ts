export type Role = 'USER' | 'ADMIN';

export type ProjectStatus = 'DRAFT' | 'PENDING_ANALYSIS' | 'ANALYZED' | 'FAILED';

export type AIAnalysisStatus = 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface UserSession {
  id: string;
  email: string;
  username: string;
  role: Role;
}

export interface TechnologyItem {
  id: string;
  name: string;
  slug: string;
  category: string;
}

export interface AIAnalysisResult {
  problem_statement: string;
  domain: string;
  technologies: Array<{ name: string; role: string }>;
  architecture_pattern: string;
  difficulty_rating: number;
  challenges: Array<{ title: string; description: string; resolution: string }>;
  inferred_skills: Array<{ skill_name: string; evidence_summary: string; confidence: number }>;
  executive_summary: string;
  confidence_score: number;
  reasoning: string;
}
