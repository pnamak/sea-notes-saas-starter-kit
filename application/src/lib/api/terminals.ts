import { Terminal, TerminalControlAction, TerminalWithCustomer } from 'types';

export interface PaginatedTerminals {
  terminals: TerminalWithCustomer[];
  total: number;
  page: number;
  pageSize: number;
}

export interface TerminalControlResponse {
  result: {
    success: boolean;
    action: TerminalControlAction;
    deviceId: string;
    message: string;
  };
  terminal: Terminal;
}

export interface TerminalSyncResponse {
  synced: number;
  created: number;
  updated: number;
  mode: 'mock' | 'live';
}

async function parseJson<T>(response: Response): Promise<T> {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data as T;
}

export const TerminalsApiClient = {
  list: async (params?: { search?: string; page?: number; pageSize?: number }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.page) query.set('page', String(params.page));
    if (params?.pageSize) query.set('pageSize', String(params.pageSize));
    const response = await fetch(`/api/terminals?${query.toString()}`);
    return parseJson<PaginatedTerminals>(response);
  },

  get: async (id: string) => {
    const response = await fetch(`/api/terminals/${id}`);
    return parseJson<TerminalWithCustomer>(response);
  },

  updateNickname: async (id: string, nickname: string) => {
    const response = await fetch(`/api/terminals/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname }),
    });
    return parseJson<Terminal>(response);
  },

  control: async (id: string, action: TerminalControlAction) => {
    const response = await fetch(`/api/terminals/${id}/control`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    return parseJson<TerminalControlResponse>(response);
  },

  sync: async () => {
    const response = await fetch('/api/admin/terminals/sync', { method: 'POST' });
    return parseJson<TerminalSyncResponse>(response);
  },

  assign: async (id: string, userId: string | null) => {
    const response = await fetch(`/api/admin/terminals/${id}/assign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId }),
    });
    return parseJson<TerminalWithCustomer>(response);
  },
};
