import { TerminalControlAction } from 'types';
import { ServiceConfigStatus } from '../status/serviceConfigStatus';
import {
  StarlinkControlResult,
  StarlinkRemoteTerminal,
  StarlinkService,
} from './starlinkService';

const DEMO_TERMINALS: StarlinkRemoteTerminal[] = [
  {
    deviceId: 'UT01000001-DEMO',
    kitSerialNumber: 'KIT-PNL-0001',
    dishSerialNumber: 'DISH-PNL-0001',
    nickname: 'Apia HQ Roof',
    serviceLineNumber: 'SL-PNL-1001',
    accountNumber: 'ACC-PACIFIC-NETWORKS',
    status: 'ONLINE',
    latitude: -13.8333,
    longitude: -171.75,
  },
  {
    deviceId: 'UT01000002-DEMO',
    kitSerialNumber: 'KIT-PNL-0002',
    dishSerialNumber: 'DISH-PNL-0002',
    nickname: 'Savaii Coastal Site',
    serviceLineNumber: 'SL-PNL-1002',
    accountNumber: 'ACC-PACIFIC-NETWORKS',
    status: 'ONLINE',
    latitude: -13.6167,
    longitude: -172.2333,
  },
  {
    deviceId: 'UT01000003-DEMO',
    kitSerialNumber: 'KIT-PNL-0003',
    dishSerialNumber: 'DISH-PNL-0003',
    nickname: 'Maritime Vessel Tautai',
    serviceLineNumber: 'SL-PNL-1003',
    accountNumber: 'ACC-PACIFIC-NETWORKS',
    status: 'STOWED',
    latitude: -14.2667,
    longitude: -170.7,
  },
  {
    deviceId: 'UT01000004-DEMO',
    kitSerialNumber: 'KIT-PNL-0004',
    dishSerialNumber: 'DISH-PNL-0004',
    nickname: 'Unassigned Spare',
    serviceLineNumber: null,
    accountNumber: 'ACC-PACIFIC-NETWORKS',
    status: 'OFFLINE',
    latitude: null,
    longitude: null,
  },
];

/**
 * Local mock of the Starlink Public API for development without reseller credentials.
 */
export class MockStarlinkService extends StarlinkService {
  private static readonly serviceName = 'Starlink API (Mock)';
  private terminals = DEMO_TERMINALS.map((t) => ({ ...t }));

  async listUserTerminals(): Promise<StarlinkRemoteTerminal[]> {
    return this.terminals.map((t) => ({ ...t }));
  }

  async getUserTerminal(deviceId: string): Promise<StarlinkRemoteTerminal | null> {
    return this.terminals.find((t) => t.deviceId === deviceId) ?? null;
  }

  async controlTerminal(
    deviceId: string,
    action: TerminalControlAction
  ): Promise<StarlinkControlResult> {
    const terminal = this.terminals.find((t) => t.deviceId === deviceId);
    if (!terminal) {
      return {
        success: false,
        action,
        deviceId,
        message: `Terminal ${deviceId} not found in mock inventory`,
      };
    }

    if (action === 'stow') {
      terminal.status = 'STOWED';
    } else if (action === 'unstow') {
      terminal.status = 'ONLINE';
    } else if (action === 'reboot') {
      terminal.status = 'ONLINE';
    }

    return {
      success: true,
      action,
      deviceId,
      message: `Mock ${action} completed for ${terminal.nickname || deviceId}`,
    };
  }

  async checkConnection(): Promise<boolean> {
    return true;
  }

  async checkConfiguration(): Promise<ServiceConfigStatus> {
    return {
      name: MockStarlinkService.serviceName,
      configured: true,
      connected: true,
      description:
        'Using mock Starlink data. Set STARLINK_CLIENT_ID and STARLINK_CLIENT_SECRET to connect to the live Pacific Networks reseller account.',
    };
  }
}
