import type { RsvpStatus } from './types';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const body = (await response.json()) as { message?: string | string[] };
      if (Array.isArray(body.message)) {
        detail = body.message.join(', ');
      } else if (body.message) {
        detail = body.message;
      }
    } catch {
      // keep default detail
    }
    throw new Error(detail);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const api = {
  listGatherings: () => request<import('./types').Gathering[]>('/api/gatherings'),
  getGathering: (id: string) =>
    request<import('./types').Gathering>(`/api/gatherings/${id}`),
  createGathering: (payload: {
    title: string;
    hostName: string;
    location: string;
    startsAt: string;
    notes?: string;
  }) =>
    request<import('./types').Gathering>('/api/gatherings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  listRsvps: (id: string) =>
    request<import('./types').Rsvp[]>(`/api/gatherings/${id}/rsvps`),
  addRsvp: (
    id: string,
    payload: { guestName: string; status: RsvpStatus; message?: string },
  ) =>
    request<import('./types').Rsvp>(`/api/gatherings/${id}/rsvps`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
