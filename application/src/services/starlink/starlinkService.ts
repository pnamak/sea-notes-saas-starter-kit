import { TerminalControlAction, TerminalStatus } from 'types';
import { ConfigurableService, ServiceConfigStatus } from '../status/serviceConfigStatus';

export interface StarlinkRemoteTerminal {
  deviceId: string;
  kitSerialNumber?: string | null;
  dishSerialNumber?: string | null;
  nickname?: string | null;
  serviceLineNumber?: string | null;
  accountNumber?: string | null;
  status: TerminalStatus;
  latitude?: number | null;
  longitude?: number | null;
  raw?: unknown;
}

export interface StarlinkControlResult {
  success: boolean;
  action: TerminalControlAction;
  deviceId: string;
  message: string;
}

/**
 * Abstraction for Starlink Public API V2 terminal operations
 * used by Pacific Networks as an authorized reseller.
 */
export abstract class StarlinkService implements ConfigurableService {
  abstract listUserTerminals(): Promise<StarlinkRemoteTerminal[]>;
  abstract getUserTerminal(deviceId: string): Promise<StarlinkRemoteTerminal | null>;
  abstract controlTerminal(
    deviceId: string,
    action: TerminalControlAction
  ): Promise<StarlinkControlResult>;
  abstract checkConnection(): Promise<boolean>;
  abstract checkConfiguration(): Promise<ServiceConfigStatus>;

  isRequired(): boolean {
    return false;
  }
}
