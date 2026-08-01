import { serverConfig } from 'settings';
import { TerminalControlAction, TerminalStatus } from 'types';
import { ServiceConfigStatus } from '../status/serviceConfigStatus';
import {
  StarlinkControlResult,
  StarlinkRemoteTerminal,
  StarlinkService,
} from './starlinkService';

/**
 * Starlink Public API V2 client for the Pacific Networks Limited reseller account.
 * Auth: OIDC client credentials → bearer token
 * Docs: https://starlink.readme.io/docs/authentication
 */
export class StarlinkApiService extends StarlinkService {
  private static readonly serviceName = 'Starlink API (V2)';
  private cachedToken: string | null = null;
  private lastConnectionError = '';

  private get config() {
    return serverConfig.Starlink;
  }

  private async getAccessToken(forceRefresh = false): Promise<string> {
    if (this.cachedToken && !forceRefresh) {
      return this.cachedToken;
    }

    const { clientId, clientSecret, authUrl } = this.config;
    if (!clientId || !clientSecret || !authUrl) {
      throw new Error('Starlink API credentials are not configured');
    }

    const body = new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'client_credentials',
    });

    const response = await fetch(authUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Starlink auth failed (${response.status}): ${text}`);
    }

    const data = (await response.json()) as { access_token?: string };
    if (!data.access_token) {
      throw new Error('Starlink auth response missing access_token');
    }

    this.cachedToken = data.access_token;
    return this.cachedToken;
  }

  private async authorizedFetch(
    path: string,
    init: RequestInit = {},
    retried = false
  ): Promise<Response> {
    const token = await this.getAccessToken(retried);
    const base = this.config.apiBaseUrl?.replace(/\/$/, '') || '';
    const response = await fetch(`${base}${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        ...(init.headers || {}),
      },
    });

    if (response.status === 401 && !retried) {
      this.cachedToken = null;
      return this.authorizedFetch(path, init, true);
    }

    return response;
  }

  private mapStatus(raw: Record<string, unknown>): TerminalStatus {
    const value = String(
      raw.status || raw.dishStatus || raw.userTerminalStatus || 'UNKNOWN'
    ).toUpperCase();

    if (value.includes('STOW')) return 'STOWED';
    if (value.includes('ONLINE') || value.includes('ACTIVE')) return 'ONLINE';
    if (value.includes('OFFLINE') || value.includes('INACTIVE')) return 'OFFLINE';
    if (value.includes('ERROR') || value.includes('ALERT')) return 'ERROR';
    return 'UNKNOWN';
  }

  private mapTerminal(raw: Record<string, unknown>): StarlinkRemoteTerminal {
    const deviceId = String(
      raw.userTerminalId || raw.deviceId || raw.id || raw.kitSerialNumber || ''
    );

    return {
      deviceId,
      kitSerialNumber: (raw.kitSerialNumber as string) || null,
      dishSerialNumber: (raw.dishSerialNumber as string) || null,
      nickname: (raw.nickname as string) || (raw.displayName as string) || null,
      serviceLineNumber: (raw.serviceLineNumber as string) || null,
      accountNumber:
        (raw.accountNumber as string) || this.config.accountNumber || null,
      status: this.mapStatus(raw),
      latitude:
        typeof raw.latitude === 'number'
          ? raw.latitude
          : typeof (raw.location as { lat?: number } | undefined)?.lat === 'number'
            ? (raw.location as { lat: number }).lat
            : null,
      longitude:
        typeof raw.longitude === 'number'
          ? raw.longitude
          : typeof (raw.location as { lng?: number } | undefined)?.lng === 'number'
            ? (raw.location as { lng: number }).lng
            : null,
      raw,
    };
  }

  async listUserTerminals(): Promise<StarlinkRemoteTerminal[]> {
    const results: StarlinkRemoteTerminal[] = [];
    let page = 0;
    let hasMore = true;

    while (hasMore) {
      const response = await this.authorizedFetch(`/user-terminals?page=${page}`);
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Failed to list terminals (${response.status}): ${text}`);
      }

      const payload = (await response.json()) as
        | { content?: Record<string, unknown>[]; results?: Record<string, unknown>[] }
        | Record<string, unknown>[];

      const pageItems = Array.isArray(payload)
        ? payload
        : payload.content || payload.results || [];

      results.push(...pageItems.map((item) => this.mapTerminal(item)));

      if (pageItems.length < 100) {
        hasMore = false;
      } else {
        page += 1;
      }
    }

    return results;
  }

  async getUserTerminal(deviceId: string): Promise<StarlinkRemoteTerminal | null> {
    const response = await this.authorizedFetch(
      `/user-terminals/${encodeURIComponent(deviceId)}`
    );
    if (response.status === 404) {
      return null;
    }
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Failed to get terminal (${response.status}): ${text}`);
    }
    const payload = (await response.json()) as Record<string, unknown>;
    return this.mapTerminal(payload);
  }

  async controlTerminal(
    deviceId: string,
    action: TerminalControlAction
  ): Promise<StarlinkControlResult> {
    const path =
      action === 'reboot'
        ? `/user-terminals/${encodeURIComponent(deviceId)}/reboot`
        : action === 'stow'
          ? `/user-terminals/${encodeURIComponent(deviceId)}/stow`
          : `/user-terminals/${encodeURIComponent(deviceId)}/unstow`;

    const response = await this.authorizedFetch(path, { method: 'POST' });
    if (!response.ok) {
      const text = await response.text();
      return {
        success: false,
        action,
        deviceId,
        message: `Starlink ${action} failed (${response.status}): ${text}`,
      };
    }

    return {
      success: true,
      action,
      deviceId,
      message: `Starlink ${action} accepted for ${deviceId}`,
    };
  }

  async checkConnection(): Promise<boolean> {
    try {
      await this.getAccessToken(true);
      const response = await this.authorizedFetch('/account');
      if (!response.ok) {
        this.lastConnectionError = `Account check failed (${response.status})`;
        return false;
      }
      return true;
    } catch (error) {
      this.lastConnectionError = error instanceof Error ? error.message : String(error);
      return false;
    }
  }

  async checkConfiguration(): Promise<ServiceConfigStatus> {
    const missing: string[] = [];
    if (!this.config.clientId) missing.push('STARLINK_CLIENT_ID');
    if (!this.config.clientSecret) missing.push('STARLINK_CLIENT_SECRET');

    if (missing.length) {
      return {
        name: StarlinkApiService.serviceName,
        configured: false,
        connected: undefined,
        configToReview: missing,
        error: 'Configuration missing',
        description:
          'Starlink Public API V2 credentials for the Pacific Networks reseller account',
      };
    }

    const connected = await this.checkConnection();
    return {
      name: StarlinkApiService.serviceName,
      configured: true,
      connected,
      configToReview: connected ? undefined : ['STARLINK_CLIENT_ID', 'STARLINK_CLIENT_SECRET'],
      error: connected ? undefined : this.lastConnectionError || 'Connection failed',
      description:
        'Starlink Public API V2 credentials for the Pacific Networks reseller account',
    };
  }
}
