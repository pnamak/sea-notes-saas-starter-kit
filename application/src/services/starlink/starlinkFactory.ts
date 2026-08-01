import { serverConfig } from 'settings';
import { StarlinkService } from './starlinkService';

/**
 * Creates a Starlink service for the Pacific Networks reseller account.
 * Falls back to mock data when credentials are not configured.
 */
export async function createStarlinkService(): Promise<StarlinkService> {
  if (serverConfig.Starlink.useMock) {
    const { MockStarlinkService } = await import('./mockStarlinkService');
    return new MockStarlinkService();
  }

  const { StarlinkApiService } = await import('./starlinkApiService');
  return new StarlinkApiService();
}
