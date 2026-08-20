export type VerificationStatus = 'REAL' | 'FAKE' | 'MISLEADING' | 'UNVERIFIED' | 'PENDING';

export type VerificationWorkflowState = 'idle' | 'input' | 'extracting_file' | 'claim_review' | 'verifying' | 'result' | 'error';

export type SourceCategory = 'ALL' | 'OFFICIAL' | 'MAJOR_NEWS' | 'FACT_CHECK' | 'SPECIALIZED' | 'SECONDARY' | 'UNKNOWN';

export type RelationType = 'SUPPORTS' | 'CONTRADICTS' | 'UNCLEAR';
export type QualityType = 'HIGH' | 'MEDIUM' | 'LOW' | 'UNKNOWN';
export type EvidenceType = 'PRIMARY' | 'SECONDARY' | 'TERTIARY' | 'UNKNOWN';
export type ConfidenceLevelType = 'HIGH' | 'MEDIUM' | 'LOW';
export type RetrievalStatus = 'FETCHED' | 'BLOCKED' | 'TIMEOUT' | 'NOT_FOUND' | 'UNSUPPORTED_CONTENT' | 'TOO_LARGE' | 'ERROR' | 'PENDING';
export type FileType = 'IMAGE' | 'PDF' | 'DOCX' | 'PPTX' | 'TXT';

// Phase 11 Authentication Interfaces
export interface UserRegisterPayload {
  email: string;
  password: string;
  display_name: string;
}

export interface UserLoginPayload {
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface UserProfileResponse {
  id: string;
  email: string;
  display_name: string;
  created_at: string;
}

// Phase 8 Conflict Types
export type ConflictType =
  | 'DIRECT_CONTRADICTION'
  | 'NUMERICAL_CONFLICT'
  | 'DATE_CONFLICT'
  | 'LOCATION_CONFLICT'
  | 'ENTITY_CONFLICT'
  | 'STATUS_CONFLICT'
  | 'CONTEXT_CONFLICT'
  | 'INTERPRETATION_CONFLICT';

export type ConflictSeverity = 'LOW' | 'MEDIUM' | 'HIGH';
export type Materiality = 'MATERIAL' | 'NON_MATERIAL';
export type AgreementLevel = 'HIGH_AGREEMENT' | 'MODERATE_AGREEMENT' | 'LOW_AGREEMENT' | 'UNRESOLVED';

// Phase 9 Event Intelligence & Entity Types
export type EntityType =
  | 'PERSON'
  | 'ORGANIZATION'
  | 'LOCATION'
  | 'COUNTRY'
  | 'CITY'
  | 'GOVERNMENT_BODY'
  | 'COMPANY'
  | 'PRODUCT'
  | 'PLATFORM'
  | 'EVENT'
  | 'POLICY'
  | 'LAW'
  | 'COURT_CASE';

export type EventType =
  | 'ANNOUNCEMENT'
  | 'DECISION'
  | 'APPROVAL'
  | 'PROPOSAL'
  | 'LAW'
  | 'POLICY'
  | 'INCIDENT'
  | 'ACCIDENT'
  | 'ARREST'
  | 'COURT_RULING'
  | 'LAUNCH'
  | 'BAN'
  | 'RESTRICTION'
  | 'ELECTION_EVENT'
  | 'PROTEST'
  | 'DISCOVERY'
  | 'REPORT'
  | 'STATEMENT'
  | 'OTHER';

export type EventStatus =
  | 'PROPOSED'
  | 'ANNOUNCED'
  | 'APPROVED'
  | 'IMPLEMENTED'
  | 'DENIED'
  | 'REJECTED'
  | 'ONGOING'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'UNKNOWN';

export interface Entity {
  id: string;
  name: string;
  type: EntityType;
  normalized_name: string;
  confidence: number;
  evidence_refs: string[];
}

export interface TimelineEvent {
  id: string;
  type: EventType;
  title: string;
  description: string;
  status: EventStatus;
  date?: string | null;
  time?: string | null;
  original_date_expression?: string | null;
  location?: string | null;
  people?: string[];
  organizations?: string[];
  evidence_refs: string[];
  confidence: number;
  has_date_conflict?: boolean;
}

export interface EventIntelligenceResult {
  entities: Entity[];
  events: TimelineEvent[];
  timeline: TimelineEvent[];
  summary: string;
}

// Phase 10 Verification History Interfaces
export interface HistoryItem {
  id: string;
  claim: string;
  extracted_claim?: string | null;
  verdict: VerificationStatus;
  confidence_score: number;
  confidence_level: string;
  input_type: string;
  status: string;
  created_at: string;
}

export interface HistoryResponse {
  items: HistoryItem[];
  total: number;
  limit: number;
  offset: number;
}

export interface VerificationStep {
  id: string;
  label: string;
  detail: string;
  status: 'pending' | 'active' | 'completed';
}

export interface EventDetails {
  date: string | null;
  time: string | null;
  location: string | null;
  people: string[];
  organizations?: string[];
  organization?: string | null;
  description?: string | null;
}

export interface EvidencePassage {
  source_url: string;
  publisher?: string | null;
  title?: string | null;
  passage: string;
  relevance_score: number;
}

export interface Source {
  id?: string;
  publisher: string | null;
  title: string;
  publishedDate?: string | null;
  published_at?: string | null;
  sourceType?: string;
  source_type: string;
  relation?: RelationType;
  quality?: QualityType;
  evidence_type?: EvidenceType;
  summary?: string | null;
  snippet?: string | null;
  evidence_summary?: string | null;
  url: string;
  relevance_score: number;
  retrieval_status?: RetrievalStatus;
  canonical_url?: string | null;
  author?: string | null;
  content_length?: number | null;
  evidence_passages?: EvidencePassage[];
}

export interface EvidenceSummary {
  sources_checked?: number;
  sourcesChecked?: number;
  supporting: number;
  contradicting: number;
  unclear: number;
  confidenceScore?: number | null;
}

export interface ConfidenceScore {
  score: number;
  level: ConfidenceLevelType;
}

export interface ClaimDecomposition {
  main_claim: string;
  entities: string[];
  qualifiers: string[];
}

export interface SourceStanceAnalysis {
  url: string;
  relation: RelationType;
  quality: QualityType;
  evidence_type: EvidenceType;
  evidence_summary: string;
}

export interface ConflictItem {
  type: ConflictType;
  severity: ConflictSeverity;
  materiality: Materiality;
  description: string;
  source_a: string;
  source_b: string;
  resolved: boolean;
  resolution?: string | null;
}

export interface ConflictAnalysis {
  has_conflict: boolean;
  agreement_level?: AgreementLevel;
  conflicts?: ConflictItem[];
  unresolved_count?: number;
  possible_same_origin_detected?: boolean;
  summary?: string | null;
}

export interface VerificationAnalysisResult {
  verdict: VerificationStatus;
  confidence: ConfidenceScore;
  claim_analysis: ClaimDecomposition;
  explanation: string;
  correct_answer: string;
  what_actually_happened?: string | null;
  event_details: EventDetails;
  evidence_summary: EvidenceSummary;
  source_analysis: SourceStanceAnalysis[];
  conflict_analysis: ConflictAnalysis;
}

export interface SearchMetadata {
  search_duration_ms: number;
  queries_used: number;
  sources_found: number;
  successful_queries: number;
  failed_queries: number;
  status: string;
}

export interface SearchResponse {
  claim: string;
  queries: string[];
  sources: Source[];
  total_sources: number;
  search_completed: boolean;
  metadata: SearchMetadata;
}

export interface PipelineVerificationResponse {
  claim: string;
  verdict_result: VerificationAnalysisResult;
  search_data: SearchResponse;
  pipeline_completed: boolean;
  verification_id?: string;
}

export interface ExtractedClaim {
  text: string;
  relevance_score: number;
}

export interface ExtractedDocument {
  filename: string;
  file_type: FileType;
  extracted_text: string;
  character_count: number;
  page_count?: number | null;
  ocr_used: boolean;
  ocr_confidence?: number | null;
  extraction_status: string;
}

export interface FileExtractionResponse {
  filename: string;
  file_type: FileType;
  extraction: ExtractedDocument;
  claims: ExtractedClaim[];
}

export interface AssistantResponse {
  answer: string;
  grounded: boolean;
  referenced_sources: string[];
  confidence: ConfidenceLevelType;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  sources?: string[];
}

export interface VerificationResult {
  id?: string;
  claimText: string;
  status: VerificationStatus;
  summary: string;
  correctAnswer: string | null;
  whatActuallyHappened: string | null;
  eventDetails: EventDetails;
  evidenceSummary: EvidenceSummary;
  confidenceData?: ConfidenceScore;
  analysisResult?: VerificationAnalysisResult;
  searchData?: SearchResponse;
  sources: Source[];
  verifiedAt: string;
  isEngineConnected: boolean;
}
