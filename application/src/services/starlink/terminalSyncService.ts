import { createDatabaseService } from 'services/database/databaseFactory';
import { createStarlinkService } from './starlinkFactory';

export interface TerminalSyncResult {
  synced: number;
  created: number;
  updated: number;
  mode: 'mock' | 'live';
}

/**
 * Pulls user terminals from the Pacific Networks Starlink account into the local portal DB.
 */
export async function syncTerminalsFromStarlink(): Promise<TerminalSyncResult> {
  const starlink = await createStarlinkService();
  const db = await createDatabaseService();
  const remoteTerminals = await starlink.listUserTerminals();

  let created = 0;
  let updated = 0;

  for (const remote of remoteTerminals) {
    if (!remote.deviceId) continue;
    const existing = await db.terminal.findByStarlinkDeviceId(remote.deviceId);
    await db.terminal.upsertFromStarlink({
      starlinkDeviceId: remote.deviceId,
      kitSerialNumber: remote.kitSerialNumber,
      dishSerialNumber: remote.dishSerialNumber,
      nickname: remote.nickname,
      serviceLineNumber: remote.serviceLineNumber,
      accountNumber: remote.accountNumber,
      status: remote.status,
      latitude: remote.latitude,
      longitude: remote.longitude,
      metadata: remote.raw ?? remote,
    });
    if (existing) {
      updated += 1;
    } else {
      created += 1;
    }
  }

  const { serverConfig } = await import('settings');
  return {
    synced: remoteTerminals.length,
    created,
    updated,
    mode: serverConfig.Starlink.useMock ? 'mock' : 'live',
  };
}
