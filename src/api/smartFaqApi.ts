import type { ChatMatchResponse, FaqsResponse, HealthResponse } from '../types/faq';

function normalizeApiBaseUrl(rawUrl: string | undefined): string {
  const trimmed = (rawUrl ?? '').trim().replace(/\/+$/, '');
  if (!trimmed) {
    return '';
  }

  // Allow explicit http(s) origins or relative base paths only
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('/')) {
    return trimmed;
  }

  return '';
}

export const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL);

function buildApiUrl(endpointPath: string): string {
  const normalizedPath = endpointPath.startsWith('/') ? endpointPath : `/${endpointPath}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string };
    if (typeof data.error === 'string' && data.error.trim().length > 0) {
      return data.error;
    }
  } catch {
    // Fallback to HTTP status message
  }
  return `Request failed with status ${response.status}.`;
}

export async function fetchHealth(): Promise<HealthResponse> {
  const response = await fetch(buildApiUrl('/api/health'));
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return response.json() as Promise<HealthResponse>;
}

export async function fetchFaqs(category?: string, search?: string): Promise<FaqsResponse> {
  const params = new URLSearchParams();
  if (category && category !== 'All') {
    params.set('category', category);
  }
  if (search && search.trim().length > 0) {
    params.set('search', search.trim());
  }

  const query = params.toString();
  const endpoint = query ? `/api/faqs?${query}` : '/api/faqs';

  const response = await fetch(buildApiUrl(endpoint));
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return response.json() as Promise<FaqsResponse>;
}

export async function sendChatMessage(
  question: string,
  threshold?: number
): Promise<ChatMatchResponse> {
  const payload: { question: string; threshold?: number } = { question };
  if (threshold !== undefined) {
    payload.threshold = threshold;
  }

  const response = await fetch(buildApiUrl('/api/chat'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  return response.json() as Promise<ChatMatchResponse>;
}
