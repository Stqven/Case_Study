import { TaxInput, TaxResult, ValidationResponse } from '../types';

// Change this to your machine's local IP when testing on a physical device
const BASE_URL = 'http://localhost:8000';

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(error.detail || `HTTP ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export const api = {
  health: () => request<{ status: string }>('/health'),

  validateInput: (data: TaxInput) =>
    request<ValidationResponse>('/validate-input', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  calculateTax: (data: TaxInput) =>
    request<TaxResult>('/calculate-tax', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};
