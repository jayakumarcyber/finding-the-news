import { HealthResponse } from '../types/api';
import {
  SearchResponse,
  PipelineVerificationResponse,
  FileExtractionResponse,
  AssistantResponse,
  ConflictAnalysis,
  EventIntelligenceResult,
  HistoryResponse,
  VerificationResult,
  UserProfileResponse,
  TokenResponse,
  UserRegisterPayload,
  UserLoginPayload,
} from '../types/verification';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export async function checkBackendHealth(): Promise<{ data: HealthResponse | null; latencyMs: number; error: string | null }> {
  const startTime = performance.now();
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/health`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    const endTime = performance.now();
    const latencyMs = Math.round(endTime - startTime);

    if (!response.ok) {
      return {
        data: null,
        latencyMs,
        error: `Server error (${response.status})`,
      };
    }

    const data: HealthResponse = await response.json();
    return { data, latencyMs, error: null };
  } catch (err) {
    const endTime = performance.now();
    const latencyMs = Math.round(endTime - startTime);
    return {
      data: null,
      latencyMs,
      error: 'Backend offline',
    };
  }
}

// Phase 11 Authentication API Functions
export async function registerUser(payload: UserRegisterPayload): Promise<{ data: UserProfileResponse | null; error: string | null }> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => null);
      const msg = errData?.detail || `Registration error (${response.status})`;
      return { data: null, error: msg };
    }

    const data: UserProfileResponse = await response.json();
    return { data, error: null };
  } catch (err) {
    return { data: null, error: 'Unable to connect to authentication server.' };
  }
}

export async function loginUser(payload: UserLoginPayload): Promise<{ data: TokenResponse | null; error: string | null }> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => null);
      const msg = errData?.detail || `Login error (${response.status})`;
      return { data: null, error: msg };
    }

    const data: TokenResponse = await response.json();
    return { data, error: null };
  } catch (err) {
    return { data: null, error: 'Unable to connect to authentication server.' };
  }
}

export async function getAuthenticatedUserProfile(token: string): Promise<{ data: UserProfileResponse | null; error: string | null }> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/me`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      return { data: null, error: `Unauthorized (${response.status})` };
    }

    const data: UserProfileResponse = await response.json();
    return { data, error: null };
  } catch (err) {
    return { data: null, error: 'Unable to fetch user profile.' };
  }
}

export async function logoutUser(token?: string | null): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/api/v1/auth/logout`, {
      method: 'POST',
      headers: token ? { 'Authorization': `Bearer ${token}` } : {},
    });
  } catch (err) {
    // Stateless logout ignore error
  }
}

export async function searchNewsClaim(claimText: string): Promise<{ data: SearchResponse | null; error: string | null }> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/verify/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ claim: claimText }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => null);
      const msg = errData?.detail || `Search API error (${response.status})`;
      return { data: null, error: msg };
    }

    const data: SearchResponse = await response.json();
    return { data, error: null };
  } catch (err) {
    return {
      data: null,
      error: 'Unable to connect to search verification server. Please ensure the backend is running.',
    };
  }
}

export async function verifyNewsClaimPipeline(
  claimText: string,
  token?: string | null
): Promise<{ data: PipelineVerificationResponse | null; error: string | null }> {
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(`${API_BASE_URL}/api/v1/verify`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ claim: claimText }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => null);
      const msg = errData?.detail || `Verification Pipeline error (${response.status})`;
      return { data: null, error: msg };
    }

    const data: PipelineVerificationResponse = await response.json();
    return { data, error: null };
  } catch (err) {
    return {
      data: null,
      error: 'Unable to connect to verification server. Please verify backend is running on port 8000.',
    };
  }
}

export async function extractFileClaims(file: File): Promise<{ data: FileExtractionResponse | null; error: string | null }> {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/api/v1/verify/file`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => null);
      const msg = errData?.detail || `File extraction API error (${response.status})`;
      return { data: null, error: msg };
    }

    const data: FileExtractionResponse = await response.json();
    return { data, error: null };
  } catch (err) {
    return {
      data: null,
      error: 'Unable to upload file. Please verify backend is running on port 8000.',
    };
  }
}

export async function askVoiceAssistant(
  questionText: string,
  verificationResult: any
): Promise<{ data: AssistantResponse | null; error: string | null }> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/assistant/ask`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        question: questionText,
        verification_result: verificationResult,
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => null);
      const msg = errData?.detail || `Assistant API error (${response.status})`;
      return { data: null, error: msg };
    }

    const data: AssistantResponse = await response.json();
    return { data, error: null };
  } catch (err) {
    return {
      data: null,
      error: 'Unable to connect to Voice Assistant server. Please verify backend is running.',
    };
  }
}

export async function analyzeConflicts(
  claimText: string,
  sources: any[]
): Promise<{ data: ConflictAnalysis | null; error: string | null }> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/verify/conflicts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        claim: claimText,
        sources: sources,
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => null);
      const msg = errData?.detail || `Conflict Analysis API error (${response.status})`;
      return { data: null, error: msg };
    }

    const data: ConflictAnalysis = await response.json();
    return { data, error: null };
  } catch (err) {
    return {
      data: null,
      error: 'Unable to connect to Conflict Analysis server. Please verify backend is running.',
    };
  }
}

export async function analyzeEventsAndTimeline(
  claimText: string,
  sources: any[]
): Promise<{ data: EventIntelligenceResult | null; error: string | null }> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/verify/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        claim: claimText,
        sources: sources,
      }),
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => null);
      const msg = errData?.detail || `Event Intelligence API error (${response.status})`;
      return { data: null, error: msg };
    }

    const data: EventIntelligenceResult = await response.json();
    return { data, error: null };
  } catch (err) {
    return {
      data: null,
      error: 'Unable to connect to Event Intelligence server. Please verify backend is running.',
    };
  }
}

// Protected History API Functions (Phase 11)
export async function fetchHistory(
  limit: number = 20,
  offset: number = 0,
  search?: string,
  verdict?: string,
  inputType?: string,
  sortBy: string = 'newest',
  token?: string | null
): Promise<{ data: HistoryResponse | null; error: string | null }> {
  try {
    const params = new URLSearchParams();
    params.append('limit', limit.toString());
    params.append('offset', offset.toString());
    params.append('sort_by', sortBy);
    if (search && search.trim()) params.append('search', search.trim());
    if (verdict && verdict.trim() && verdict !== 'ALL') params.append('verdict', verdict.trim());
    if (inputType && inputType.trim() && inputType !== 'ALL') params.append('input_type', inputType.trim());

    const headers: Record<string, string> = { 'Accept': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(`${API_BASE_URL}/api/v1/history?${params.toString()}`, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      return { data: null, error: `History API error (${response.status})` };
    }

    const data: HistoryResponse = await response.json();
    return { data, error: null };
  } catch (err) {
    return { data: null, error: 'Unable to fetch verification history.' };
  }
}

export async function fetchHistoryById(
  verificationId: string,
  token?: string | null
): Promise<{ data: VerificationResult | null; error: string | null }> {
  try {
    const headers: Record<string, string> = { 'Accept': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(`${API_BASE_URL}/api/v1/history/${verificationId}`, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      return { data: null, error: `Verification session not found (${response.status})` };
    }

    const data: VerificationResult = await response.json();
    return { data, error: null };
  } catch (err) {
    return { data: null, error: 'Unable to fetch verification details.' };
  }
}

export async function deleteHistoryItem(
  verificationId: string,
  token?: string | null
): Promise<{ success: boolean; error: string | null }> {
  try {
    const headers: Record<string, string> = { 'Accept': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const response = await fetch(`${API_BASE_URL}/api/v1/history/${verificationId}`, {
      method: 'DELETE',
      headers,
    });

    if (!response.ok) {
      return { success: false, error: `Failed to delete verification item (${response.status})` };
    }

    return { success: true, error: null };
  } catch (err) {
    return { success: false, error: 'Unable to delete verification history item.' };
  }
}
