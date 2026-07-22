export const API_PREFIX = '/api/v1';

export const MAX_EVIDENCE_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export const ALLOWED_EVIDENCE_MIME_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'text/plain',
  'text/markdown',
];

export const PROBLEM_DIFFICULTY_LABELS: Record<number, string> = {
  1: 'Basic / Standard',
  2: 'Moderate Complexity',
  3: 'Advanced Architectural Challenge',
  4: 'High-Concurrency / Distributed Problem',
  5: 'Expert / Research-Level System Challenge',
};
