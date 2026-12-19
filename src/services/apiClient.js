const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, { status = 500, code = 'API_ERROR', details } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const inFlightGetRequests = new Map();

async function executeRequest(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = new Headers(options.headers || {});

  if (!isFormData && options.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
      body:
        !isFormData && options.body !== undefined && typeof options.body !== 'string'
          ? JSON.stringify(options.body)
          : options.body,
    });
  } catch (networkError) {
    throw new ApiError(
      'Unable to reach the BizKavach backend server. Please check that the server is running and try again.',
      { status: 0, code: 'NETWORK_ERROR', details: networkError?.message },
    );
  }

  let payload = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json().catch(() => null);
  }

  if (!response.ok || (payload && payload.success === false)) {
    const message =
      payload?.error?.message ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, {
      status: response.status,
      code: payload?.error?.code || 'HTTP_ERROR',
      details: payload?.error?.details,
    });
  }

  return payload?.data !== undefined ? payload.data : payload;
}

export function apiRequest(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  if (method === 'GET' && !options.skipDedup) {
    const existing = inFlightGetRequests.get(path);
    if (existing) return existing;

    const promise = executeRequest(path, { ...options, method }).finally(() => {
      inFlightGetRequests.delete(path);
    });
    inFlightGetRequests.set(path, promise);
    return promise;
  }

  return executeRequest(path, { ...options, method });
}

export const apiClient = {
  getHealth: () => apiRequest('/api/health'),

  // Merchant profile
  getMerchantProfile: () => apiRequest('/api/merchant/profile'),
  updateMerchantProfile: (payload) =>
    apiRequest('/api/merchant/profile', { method: 'PUT', body: payload }),

  // Coverage
  getCoverage: () => apiRequest('/api/coverage'),
  updateCoverage: (selectedModuleIds) =>
    apiRequest('/api/coverage', { method: 'PUT', body: { selectedModuleIds } }),

  // Bills & inventory
  getBills: () => apiRequest('/api/bills'),
  createBill: (payloadOrFormData) =>
    apiRequest('/api/bills', { method: 'POST', body: payloadOrFormData }),
  getInventorySummary: () => apiRequest('/api/inventory/summary'),

  // Merchant claims
  getMerchantClaims: (status) =>
    apiRequest(status ? `/api/claims?status=${encodeURIComponent(status)}` : '/api/claims'),
  createClaim: (payload) =>
    apiRequest('/api/claims', { method: 'POST', body: payload }),
  getMerchantClaim: (id) => apiRequest(`/api/claims/${encodeURIComponent(id)}`),
  updateClaimDraft: (id, payload) =>
    apiRequest(`/api/claims/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  addClaimEvidence: (id, payloadOrFormData) =>
    apiRequest(`/api/claims/${encodeURIComponent(id)}/evidence`, {
      method: 'POST',
      body: payloadOrFormData,
    }),
  confirmClaim: (id) =>
    apiRequest(`/api/claims/${encodeURIComponent(id)}/confirm`, {
      method: 'PUT',
      body: { confirmed: true },
    }),
  submitClaim: (id) =>
    apiRequest(`/api/claims/${encodeURIComponent(id)}/submit`, { method: 'POST' }),
  getClaimStatus: (id) =>
    apiRequest(`/api/claims/${encodeURIComponent(id)}/status`),
  submitClaimDocument: (id, payloadOrFormData) =>
    apiRequest(`/api/claims/${encodeURIComponent(id)}/documents`, {
      method: 'POST',
      body: payloadOrFormData,
    }),

  // Reviewer
  getReviewerClaims: (status) =>
    apiRequest(
      status
        ? `/api/reviewer/claims?status=${encodeURIComponent(status)}`
        : '/api/reviewer/claims',
    ),
  getReviewerClaim: (id) =>
    apiRequest(`/api/reviewer/claims/${encodeURIComponent(id)}`),
  addReviewerNote: (id, payload) =>
    apiRequest(`/api/reviewer/claims/${encodeURIComponent(id)}/notes`, {
      method: 'POST',
      body: payload,
    }),
  requestClaimInfo: (id, payload) =>
    apiRequest(`/api/reviewer/claims/${encodeURIComponent(id)}/request-information`, {
      method: 'POST',
      body: payload,
    }),
  markClaimUnderReview: (id, payload) =>
    apiRequest(`/api/reviewer/claims/${encodeURIComponent(id)}/under-review`, {
      method: 'POST',
      body: payload,
    }),
  recordReviewerOutcome: (id, payload) =>
    apiRequest(`/api/reviewer/claims/${encodeURIComponent(id)}/outcome`, {
      method: 'POST',
      body: payload,
    }),
};
